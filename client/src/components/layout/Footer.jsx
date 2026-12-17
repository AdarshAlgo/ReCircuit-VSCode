import React from 'react';
import { Recycle, ShieldCheck, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-base">
              <div className="w-7 h-7 rounded-lg bg-teal-600 flex items-center justify-center text-white">
                <Recycle className="w-4 h-4" />
              </div>
              ReCircuit
            </div>
            <p className="text-slate-400 max-w-sm leading-relaxed">
              A MERN-based e-waste collection and road-routing optimization platform. Connecting
              environmentally conscious citizens with authorized e-waste recovery centers to prevent toxic
              landfill contamination.
            </p>
            <p className="text-[11px] text-slate-500">
              MCA Major Project &bull; Sustainable Urban Computing &bull; Individual Developer Mode
            </p>
          </div>

          {/* Platform Navigation */}
          <div>
            <h4 className="text-slate-200 font-semibold text-xs tracking-wider uppercase mb-3">
              Platform
            </h4>
            <ul className="space-y-2">
              <li>
                <Link to="/centers" className="hover:text-teal-400 transition-colors">
                  Recycling Center Locator
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-teal-400 transition-colors">
                  Facility Onboarding
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-teal-400 transition-colors">
                  Schedule Citizen Pickup
                </Link>
              </li>
            </ul>
          </div>

          {/* Academic & Environmental Disclosure */}
          <div>
            <h4 className="text-slate-200 font-semibold text-xs tracking-wider uppercase mb-3">
              Notice & Ethics
            </h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Verified center badges reflect administrative approval on this platform and do not substitute
              for statutory environmental permits. Routing calculations utilize OpenStreetMap and OSRM road
              network services.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-500">
            &copy; {new Date().getFullYear()} ReCircuit Platform. Open-source educational project.
          </p>
          <div className="flex items-center gap-1 text-slate-500">
            <span>Built with care for a cleaner planet</span>
            <Heart className="w-3.5 h-3.5 text-teal-500 fill-teal-500" />
          </div>
        </div>
      </div>
    </footer>
  );
};
