import React, { useState, useEffect } from 'react';
import * as adminApi from '../../api/adminApi';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { Alert } from '../../components/common/Alert';
import {
  Database,
  Search,
  RefreshCw,
  Copy,
  Check,
  Code,
  Table,
  Layers,
  Server,
  FileJson,
} from 'lucide-react';

export const AdminDatabasePage = () => {
  const [overview, setOverview] = useState(null);
  const [activeCollection, setActiveCollection] = useState('users');
  const [documents, setDocuments] = useState([]);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'json'
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [alertInfo, setAlertInfo] = useState(null);

  const fetchOverview = async () => {
    try {
      setLoadingOverview(true);
      const res = await adminApi.getDatabaseOverview();
      if (res.success && res.data) {
        setOverview(res.data);
      }
    } catch (err) {
      console.error('[DatabaseExplorer] Overview error:', err);
      setAlertInfo({ type: 'error', message: 'Failed to connect to database inspection service' });
    } finally {
      setLoadingOverview(false);
    }
  };

  const fetchCollection = async (collName) => {
    try {
      setLoadingDocs(true);
      const res = await adminApi.getCollectionData(collName, { limit: 100 });
      if (res.success && res.data) {
        setDocuments(res.data.documents || []);
      }
    } catch (err) {
      console.error('[DatabaseExplorer] Collection fetch error:', err);
    } finally {
      setLoadingDocs(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  useEffect(() => {
    if (activeCollection) {
      fetchCollection(activeCollection);
    }
  }, [activeCollection]);

  const handleCopyJson = (doc, id) => {
    navigator.clipboard.writeText(JSON.stringify(doc, null, 2));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredDocs = documents.filter((doc) => {
    if (!search) return true;
    const str = JSON.stringify(doc).toLowerCase();
    return str.includes(search.toLowerCase());
  });

  if (loadingOverview) {
    return <LoadingSpinner message="Connecting to MongoDB inspection service..." />;
  }

  const collections = overview?.collections || [];
  const dbStats = overview?.stats || {};
  const currentCollInfo = collections.find((c) => c.id === activeCollection);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 tracking-tight flex items-center gap-2">
            <Database className="w-6 h-6 text-teal-600" /> Live MongoDB Explorer & Data Viewer
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Real-time inspection of persisted MongoDB collections, documents, GeoJSON coordinates, and system states.
          </p>
        </div>

        {/* Database Connection Indicator */}
        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-mono shadow-xs self-start sm:self-auto">
          <Server className="w-3.5 h-3.5 text-teal-400" />
          <span>{dbStats.databaseName}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-emerald-400 text-[11px] font-sans font-bold">{dbStats.readyState}</span>
        </div>
      </div>

      {alertInfo && (
        <Alert
          type={alertInfo.type}
          message={alertInfo.message}
          onClose={() => setAlertInfo(null)}
        />
      )}

      {/* Collection Navigation Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
        {collections.map((coll) => {
          const isActive = activeCollection === coll.id;
          return (
            <button
              key={coll.id}
              onClick={() => {
                setActiveCollection(coll.id);
                setSearch('');
              }}
              className={`p-3 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                isActive
                  ? 'bg-teal-50 dark:bg-teal-950/50 border-teal-500 text-teal-950 font-bold shadow-xs ring-1 ring-teal-500'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
              }`}
            >
              <span className="text-xs font-bold truncate block">{coll.label}</span>
              <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100/80">
                <span className="text-[10px] text-slate-400 font-mono">col: {coll.id}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md font-mono text-[10px] font-bold ${
                    isActive ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {coll.documentCount}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Explorer Controls & View Toggle */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={`Search in ${currentCollInfo?.label || 'collection'}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800"
          />
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs">
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1 px-3 py-1 rounded-lg font-semibold transition-colors ${
                viewMode === 'table' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Table className="w-3.5 h-3.5" /> Table
            </button>
            <button
              onClick={() => setViewMode('json')}
              className={`flex items-center gap-1 px-3 py-1 rounded-lg font-semibold transition-colors ${
                viewMode === 'json' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xs' : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Code className="w-3.5 h-3.5" /> Raw JSON
            </button>
          </div>

          <button
            onClick={() => {
              fetchOverview();
              fetchCollection(activeCollection);
            }}
            className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-600 dark:text-slate-300 transition-colors"
            title="Refresh database records"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Document View */}
      {loadingDocs ? (
        <LoadingSpinner size="sm" message={`Querying collection '${activeCollection}'...`} />
      ) : filteredDocs.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="No documents in this collection"
          description={
            search
              ? `No records matching search "${search}".`
              : `The collection '${activeCollection}' is currently empty.`
          }
        />
      ) : viewMode === 'table' ? (
        /* Table View */
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto max-h-[600px]">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800 sticky top-0 z-10">
                <tr>
                  <th className="px-5 py-3">_id</th>
                  <th className="px-5 py-3">Primary Details</th>
                  <th className="px-5 py-3">Status / Role / Action</th>
                  <th className="px-5 py-3">Created At</th>
                  <th className="px-5 py-3 text-right">Raw JSON</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono text-[11px]">
                {filteredDocs.map((doc) => (
                  <tr key={doc._id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3 font-bold text-teal-800 dark:text-teal-300 whitespace-nowrap">
                      {String(doc._id).slice(-8)}
                    </td>
                    <td className="px-5 py-3 font-sans max-w-xs truncate">
                      {doc.name || doc.email || doc.title || doc.action || doc.entityType || '—'}
                      {doc.address && (
                        <span className="block text-[10px] text-slate-400 font-mono truncate">
                          {doc.address.formatted || doc.address.street}
                        </span>
                      )}
                      {doc.items && (
                        <span className="block text-[10px] text-slate-400 font-mono">
                          {doc.items.length} item categories
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3 font-sans whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800">
                        {doc.status || doc.role || doc.action || doc.type || doc.verificationStatus || 'N/A'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-400 whitespace-nowrap">
                      {doc.createdAt ? new Date(doc.createdAt).toLocaleString() : '—'}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => handleCopyJson(doc, doc._id)}
                        className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 transition-colors"
                        title="Copy JSON document"
                      >
                        {copiedId === doc._id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="p-3 bg-slate-50 dark:bg-slate-800/70 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 flex justify-between font-mono">
            <span>Collection: {activeCollection}</span>
            <span>Displaying {filteredDocs.length} documents</span>
          </div>
        </div>
      ) : (
        /* Raw JSON Inspector View */
        <div className="space-y-4">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex justify-between items-center px-1">
            <span>Showing {filteredDocs.length} raw JSON documents</span>
          </div>
          <div className="space-y-3">
            {filteredDocs.map((doc, idx) => (
              <div
                key={doc._id || idx}
                className="bg-slate-900 rounded-2xl p-4 text-slate-100 font-mono text-[11px] overflow-hidden relative shadow-md"
              >
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-[10px] text-slate-400">
                  <span>Document #{idx + 1} &bull; ID: {doc._id}</span>
                  <button
                    onClick={() => handleCopyJson(doc, doc._id)}
                    className="flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-teal-300 font-semibold transition-colors"
                  >
                    {copiedId === doc._id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" /> Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copy Document
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto text-teal-300 max-h-72 leading-relaxed">
                  {JSON.stringify(doc, null, 2)}
                </pre>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
