import axios from 'axios';
import { config } from '../config/env.js';
import { isValidCoordinate, haversineDistanceMeters } from '../utils/geo.js';
import { BadRequestError } from '../utils/errors.js';

/**
 * Service to interface with OSRM (Open Source Routing Machine) or compatible routing backends.
 */
class RoutingService {
  constructor() {
    this.provider = config.routingProvider;
    this.baseUrl = config.osrmBaseUrl;
    this.timeout = 7000; // 7 seconds timeout
  }

  /**
   * Fetches the distance matrix for coordinates using OSRM Table Service.
   * Coordinates array format: [[lon, lat], [lon, lat], ...]
   * Returns distance matrix in meters.
   */
  async getDistanceMatrix(coordinates) {
    if (coordinates.length < 2) {
      return { distances: [[0]], durations: [[0]], providerUsed: this.provider, simulated: false };
    }

    const coordString = coordinates.map((c) => `${c[0]},${c[1]}`).join(';');
    const url = `${this.baseUrl}/table/v1/driving/${coordString}?annotations=distance,duration`;

    try {
      const response = await axios.get(url, { timeout: this.timeout });
      if (response.data && response.data.code === 'Ok' && response.data.distances) {
        return {
          distances: response.data.distances, // in meters
          durations: response.data.durations, // in seconds
          providerUsed: 'osrm-table',
          simulated: false,
        };
      }
      throw new Error(`OSRM Table response error: ${response.data ? response.data.code : 'No data'}`);
    } catch (err) {
      console.warn(`[RoutingService] OSRM Table API call failed (${err.message}). Using geodesic matrix fallback.`);
      return this.computeGeodesicMatrix(coordinates);
    }
  }

  /**
   * Geodesic fallback matrix using Haversine with urban road circuity factor (~1.35).
   * Used if external OSRM service is unreachable or rate-limited.
   */
  computeGeodesicMatrix(coordinates) {
    const n = coordinates.length;
    const distances = Array.from({ length: n }, () => Array(n).fill(0));
    const durations = Array.from({ length: n }, () => Array(n).fill(0));
    const averageUrbanSpeedMps = 8.33; // ~30 km/h in city traffic

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) {
          distances[i][j] = 0;
          durations[i][j] = 0;
        } else {
          const directDist = haversineDistanceMeters(coordinates[i], coordinates[j]);
          const estimatedRoadDist = Math.round(directDist * 1.35); // 1.35 road winding factor
          distances[i][j] = estimatedRoadDist;
          durations[i][j] = Math.round(estimatedRoadDist / averageUrbanSpeedMps);
        }
      }
    }

    return {
      distances,
      durations,
      providerUsed: 'geodesic-fallback',
      simulated: true,
      warning: 'Live OSRM routing service was unavailable; computed distances using road network circuity estimates.',
    };
  }

  /**
   * Computes nearest-neighbor TSP tour starting and returning to depot (index 0).
   * Returns ordered indices: [0, nextStop, ..., 0]
   */
  nearestNeighborOptimization(distanceMatrix) {
    const numLocations = distanceMatrix.length;
    if (numLocations <= 2) {
      // 0 (depot) and 1 (single stop) -> [0, 1, 0]
      return numLocations === 2 ? [0, 1, 0] : [0, 0];
    }

    const visited = new Set();
    const tour = [0]; // Start at center depot
    visited.add(0);

    let current = 0;
    while (visited.size < numLocations) {
      let nearestNext = -1;
      let minDistance = Infinity;

      for (let i = 1; i < numLocations; i++) {
        if (!visited.has(i)) {
          const cost = distanceMatrix[current][i];
          if (cost < minDistance) {
            minDistance = cost;
            nearestNext = i;
          }
        }
      }

      if (nearestNext !== -1) {
        tour.push(nearestNext);
        visited.add(nearestNext);
        current = nearestNext;
      } else {
        break;
      }
    }

    // Return to starting depot
    tour.push(0);
    return tour;
  }

  /**
   * Fetches full road route geometry and step metrics from OSRM Route Service.
   * Coordinates in visit order: [[lon, lat], [lon, lat], ...]
   */
  async getRouteGeometry(orderedCoords) {
    if (orderedCoords.length < 2) {
      return {
        distanceMeters: 0,
        durationSeconds: 0,
        geometry: { type: 'LineString', coordinates: orderedCoords },
        providerUsed: this.provider,
      };
    }

    const coordString = orderedCoords.map((c) => `${c[0]},${c[1]}`).join(';');
    const url = `${this.baseUrl}/route/v1/driving/${coordString}?overview=full&geometries=geojson&steps=false`;

    try {
      const response = await axios.get(url, { timeout: this.timeout });
      if (
        response.data &&
        response.data.code === 'Ok' &&
        response.data.routes &&
        response.data.routes.length > 0
      ) {
        const route = response.data.routes[0];
        return {
          distanceMeters: Math.round(route.distance),
          durationSeconds: Math.round(route.duration),
          geometry: route.geometry, // GeoJSON LineString
          providerUsed: 'osrm-route',
          warning: null,
        };
      }
      throw new Error(`OSRM Route error: ${response.data ? response.data.code : 'No route'}`);
    } catch (err) {
      console.warn(`[RoutingService] OSRM Route geometry call failed (${err.message}). Using fallback route line.`);

      // Compute total distance from piecewise haversine
      let totalDist = 0;
      for (let i = 0; i < orderedCoords.length - 1; i++) {
        totalDist += haversineDistanceMeters(orderedCoords[i], orderedCoords[i + 1]) * 1.35;
      }

      const totalMeters = Math.round(totalDist);
      const totalSeconds = Math.round(totalMeters / 8.33);

      return {
        distanceMeters: totalMeters,
        durationSeconds: totalSeconds,
        geometry: {
          type: 'LineString',
          coordinates: orderedCoords,
        },
        providerUsed: 'geodesic-fallback',
        warning: 'Road network geometry service was temporarily unreachable; generated direct road route segment line.',
      };
    }
  }

  /**
   * Main route optimization method for a batch.
   * Compares original order vs optimized order.
   *
   * @param {Object} depotCenter - Center document with location { coordinates: [lon, lat] }
   * @param {Array} pickupStops - Array of { requestId, coordinates: [lon, lat], address, items }
   */
  async planAndOptimizeBatchRoute(depotCenter, pickupStops) {
    if (!depotCenter || !isValidCoordinate(depotCenter.location.coordinates)) {
      throw new BadRequestError('Invalid collection center depot coordinates');
    }

    if (!Array.isArray(pickupStops) || pickupStops.length === 0) {
      throw new BadRequestError('Batch must have at least one pickup location to optimize');
    }

    for (const stop of pickupStops) {
      if (!isValidCoordinate(stop.coordinates)) {
        throw new BadRequestError(`Invalid coordinates for pickup stop: ${stop.requestId}`);
      }
    }

    // 0: Depot, 1..N: Pickups
    const allLocations = [depotCenter.location.coordinates, ...pickupStops.map((s) => s.coordinates)];

    // 1. Get distance matrix (road or geodesic fallback)
    const matrixResult = await this.getDistanceMatrix(allLocations);
    const { distances, durations, simulated, warning: matrixWarning } = matrixResult;

    // 2. Original sequence calculation (Depot -> stop 1 -> stop 2 ... -> Depot)
    const originalTourIndices = [
      0,
      ...pickupStops.map((_, idx) => idx + 1),
      0,
    ];
    const originalCoords = originalTourIndices.map((idx) => allLocations[idx]);
    const originalRouteData = await this.getRouteGeometry(originalCoords);

    // 3. Nearest-Neighbor Optimized sequence calculation
    const optimizedTourIndices = this.nearestNeighborOptimization(distances);
    const optimizedCoords = optimizedTourIndices.map((idx) => allLocations[idx]);
    const optimizedRouteData = await this.getRouteGeometry(optimizedCoords);

    // Map tour indices back to pickup request IDs
    // tour starts with 0 (depot) and ends with 0 (depot); intermediate indices are stops (1-based)
    const orderedStops = [];
    for (let i = 1; i < optimizedTourIndices.length - 1; i++) {
      const stopIndex = optimizedTourIndices[i] - 1;
      orderedStops.push(pickupStops[stopIndex]);
    }

    // Performance comparison
    const origDist = originalRouteData.distanceMeters;
    const optDist = optimizedRouteData.distanceMeters;
    let reductionPercent = 0;
    if (origDist > 0) {
      reductionPercent = Math.round(((origDist - optDist) / origDist) * 10000) / 100;
    }

    const warning =
      matrixWarning || optimizedRouteData.warning || (simulated ? 'Generated with fallback routing heuristic' : null);

    return {
      orderedRequestIds: orderedStops.map((s) => s.requestId),
      orderedStops,
      originalOrder: {
        distanceMeters: originalRouteData.distanceMeters,
        durationSeconds: originalRouteData.durationSeconds,
        stops: pickupStops.map((s) => s.requestId),
      },
      optimizedOrder: {
        distanceMeters: optimizedRouteData.distanceMeters,
        durationSeconds: optimizedRouteData.durationSeconds,
        geometry: optimizedRouteData.geometry,
      },
      reductionPercent,
      routeProvider: optimizedRouteData.providerUsed,
      routeGeneratedAt: new Date(),
      warning,
    };
  }
}

export const routingService = new RoutingService();
