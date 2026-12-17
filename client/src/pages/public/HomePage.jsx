import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Recycle,
  MapPin,
  Calendar,
  Truck,
  ShieldCheck,
  Cpu,
  Laptop,
  Smartphone,
  BatteryCharging,
  Tv,
  Cable,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import * as centerApi from '../../api/centerApi';

export const HomePage = () => {
  const [centersCount, setCentersCount] = useState(3);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await centerApi.getVerifiedCenters({ limit: 1 });
        if (res.success && res.data?.pagination) {
          setCentersCount(res.data.pagination.total);
        }
      } catch (e) {
        // Fallback default
      }
    };
    loadStats();
  }, []);

  const categories = [
    { name: 'Laptops & PCs', icon: Laptop, desc: 'Motherboards, RAM, storage drives, and components' },
    { name: 'Phones & Tablets', icon: Smartphone, desc: 'Lithium smartphones, tablets, and handheld devices' },
    { name: 'Batteries & Cells', icon: BatteryCharging, desc: 'Li-ion, NiMH, and sealed lead-acid batteries' },
    { name: 'Screens & Displays', icon: Tv, desc: 'Monitors, LED screens, and digital displays' },
    { name: 'Cables & Peripherals', icon: Cable, desc: 'Power adaptors, chargers, copper wires, and keyboards' },
    { name: 'Circuit Hardware', icon: Cpu, desc: 'Servers, telecom switches, and embedded boards' },
  ];

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/70 via-slate-50 to-white dark:from-teal-950/30 dark:via-slate-950 dark:to-slate-950 pt-16 pb-24 border-b border-slate-100 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-100/80 dark:bg-teal-950/80 text-teal-800 dark:text-teal-300 text-xs font-semibold tracking-wide border border-teal-200 dark:border-teal-800">
              <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
              Empowering Responsible Electronics Recovery & Route Optimization
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Give Your Old Electronics A{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-600 to-forest-600 dark:from-teal-400 dark:to-emerald-400">
                Sustainable Second Life
              </span>
            </h1>

            <p className="text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Millions of electronics are discarded into municipal landfills annually, leaching toxic
              heavy metals into groundwater. ReCircuit connects you with verified collection facilities and
              plans fuel-efficient pickup circuits.
            </p>

            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/centers"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-teal-600 text-white font-semibold hover:bg-teal-700 shadow-md shadow-teal-700/20 transition-all hover:gap-3"
              >
                <MapPin className="w-4 h-4" />
                Find a Recycling Center
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/citizen/new-pickup"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:border-slate-300 shadow-xs transition-all"
              >
                <Calendar className="w-4 h-4 text-teal-600" />
                Schedule Doorstep Pickup
              </Link>
            </div>

            {/* Quick Metrics Banner */}
            <div className="pt-10 grid grid-cols-2 sm:grid-cols-3 gap-6 max-w-xl mx-auto text-center border-t border-slate-200/60 dark:border-slate-800 mt-10">
              <div>
                <p className="text-2xl font-bold text-slate-900 dark:text-white">{centersCount}+</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Verified Facilities</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-teal-700 dark:text-teal-400">100%</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Road-Optimized Trips</p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-2xl font-bold text-forest-700 dark:text-emerald-400">Zero</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Landfill Policy</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-teal-600">Simple 3-Step Lifecycle</h2>
          <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100">How ReCircuit Works</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            A transparent and auditable workflow designed for residents and certified recycling operators.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-teal-300 transition-all space-y-4">
            <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-400 flex items-center justify-center font-bold text-lg">
              1
            </div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">Locate or Request</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Explore nearby authorized e-waste depots on our interactive geospatial map, or submit a
              doorstep collection request with your specific electronics and estimated weights.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-teal-300 transition-all space-y-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 flex items-center justify-center font-bold text-lg">
              2
            </div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">Road Route Optimization</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Collection centers group incoming requests into geographic batches. Our OSRM road-routing
              engine computes the optimal sequence to minimize travel kilometers and emissions.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs hover:border-teal-300 transition-all space-y-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 flex items-center justify-center font-bold text-lg">
              3
            </div>
            <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100">Verified Recycling & Audit</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Every collected device is weighed and processed under verified protocols. Residents receive
              in-app status confirmations and track their measurable environmental contributions.
            </p>
          </div>
        </div>
      </section>

      {/* Accepted Categories Section */}
      <section className="bg-slate-100/70 dark:bg-slate-900/50 py-16 border-y border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-teal-600">Coverage</h2>
            <h3 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Accepted E-Waste Categories</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Our partner facilities accept almost all forms of domestic and enterprise electronics.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start gap-4 shadow-2xs hover:shadow-sm transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-400 flex items-center justify-center flex-shrink-0">
                    <Icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 text-base">{cat.name}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{cat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Problem & Impact Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-slate-900 to-forest-950 text-white rounded-3xl p-8 sm:p-12 lg:p-16 relative overflow-hidden shadow-xl">
          <div className="relative z-10 max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/500/20 text-teal-300 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" /> Why E-Waste Recycling Matters
            </div>
            <h3 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Prevent Toxic Contamination. Recover Critical Rare Minerals.
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              Electronic devices contain valuable gold, silver, copper, and palladium, alongside hazardous
              materials like mercury, cadmium, and brominated flame retardants. Discarding them in domestic
              trash exposes sanitation workers and municipal aquifers to permanent chemical contamination.
            </p>
            <div className="pt-2 flex flex-wrap gap-4 text-xs font-medium text-slate-200">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400" /> Lead & Mercury Containment
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400" /> Precious Metal Urban Mining
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400" /> Reduced Route Fuel Burn
              </span>
            </div>
            <div className="pt-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-50 dark:bg-teal-950/500 text-slate-950 font-bold hover:bg-teal-400 transition-colors"
              >
                Join As Resident Or Center Operator
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
