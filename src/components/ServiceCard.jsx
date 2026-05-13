import React, { useMemo, useState } from 'react';
import { Card, CardContent } from './Card';
import { Link } from 'react-router-dom';

const ServiceCard = ({ service = {}, index = 0 }) => {
  const { title, price, desc, features } = service;
  // selected keys: feature -> `${i}` , subfeature -> `${i}-${j}`
  const [selected, setSelected] = useState(() => new Set());

  const toText = (val) => {
    if (val == null) return '';
    if (typeof val === 'string' || typeof val === 'number') return String(val);
    if (typeof val === 'object') {
      if ('name' in val && typeof val.name === 'string') return val.name;
      if ('title' in val && typeof val.title === 'string') return val.title;
      if ('price' in val) return String(val.price);
      try { return JSON.stringify(val); } catch (e) { return '' }
    }
    return String(val);
  };

  const parsePrice = (f) => {
    if (!f) return 0;
    if (typeof f === 'object') {
      const p = f.price;
      if (typeof p === 'number') return p;
      if (typeof p === 'string') {
        const digits = p.replace(/[^0-9.]/g, '');
        return digits ? Number(digits) : 0;
      }
      return 0;
    }
    if (typeof f === 'string') {
      // try to extract trailing price if present like 'Feature|500' or 'Feature - ₹500'
      const match = f.match(/\|\s*([0-9,.]+)/) || f.match(/([0-9,.]+)\s*$/);
      if (match) return Number(match[1].replace(/,/g, '')) || 0;
      return 0;
    }
    return 0;
  };

  const featureList = Array.isArray(features) ? features : [];

  const total = useMemo(() => {
    let sum = 0;
    featureList.forEach((f, i) => {
      // parent feature selected
      if (selected.has(String(i))) sum += parsePrice(f);
      // add subfeatures
      if (f && typeof f === 'object' && Array.isArray(f.subfeatures)) {
        f.subfeatures.forEach((sf, j) => {
          if (selected.has(`${i}-${j}`)) sum += parsePrice(sf);
        });
      }
    });
    return sum;
  }, [selected, featureList]);

  const toggle = (key) => {
    setSelected(prev => {
      const next = new Set(prev);
      // subfeature key like 'i-j'
      if (String(key).includes('-')) {
        const [pi, sj] = String(key).split('-');
        if (next.has(key)) {
          next.delete(key);
        } else {
          next.add(key);
          // ensure parent selected
          next.add(String(pi));
        }
      } else {
        // parent toggle: select/deselect all subs
        const i = String(key);
        const f = featureList[Number(i)];
        const subs = (f && typeof f === 'object' && Array.isArray(f.subfeatures)) ? f.subfeatures : [];
        if (next.has(i)) {
          next.delete(i);
          subs.forEach((_, j) => next.delete(`${i}-${j}`));
        } else {
          next.add(i);
          subs.forEach((_, j) => next.add(`${i}-${j}`));
        }
      }
      return next;
    });
  };

  // collapse state for showing/hiding subfeatures
  const [open, setOpen] = useState(() => new Set());
  const toggleOpen = (i) => {
    setOpen(prev => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i); else next.add(i);
      return next;
    });
  };

  return (
    <Card className="h-full">
      <CardContent>
        <div className="flex flex-col h-full">
          <div className="pt-4 mb-4">
            <h3 className="text-2xl font-semibold text-white">{toText(title)}</h3>
            {price && <div className="text-accent font-medium mt-2">{toText(price)}</div>}
            {desc && <p className="text-gray-300 mt-3">{toText(desc)}</p>}
          </div>

          {featureList && featureList.length > 0 && (
            <div className="mt-auto text-sm text-gray-300">
              <ul className="space-y-3">
                {featureList.map((f, i) => {
                  const name = (typeof f === 'string') ? f : (f.name ?? toText(f));
                  const priceVal = parsePrice(f);
                  const subfeatures = (f && typeof f === 'object' && Array.isArray(f.subfeatures)) ? f.subfeatures : [];
                  return (
                    <li key={i} className="">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={selected.has(String(i))}
                              onChange={() => toggle(String(i))}
                              className="w-4 h-4 accent-accent rounded"
                            />
                            <span className="text-gray-200">{name}</span>
                          </label>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-accent">{priceVal ? `₹${priceVal}` : ''}</div>
                          {subfeatures.length > 0 && (
                            <button type="button" onClick={() => toggleOpen(i)} aria-label="Toggle subfeatures" className={`transform transition-transform ${open.has(i) ? 'rotate-180' : 'rotate-0'}`}>
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400"><path d="M6 9l6 6 6-6" /></svg>
                            </button>
                          )}
                        </div>
                      </div>

                      {subfeatures.length > 0 && open.has(i) && (
                        <ul className="pl-8 mt-2 space-y-2">
                          {subfeatures.map((sf, j) => {
                            const sname = (typeof sf === 'string') ? sf : (sf.name ?? toText(sf));
                            const sprice = parsePrice(sf);
                            return (
                              <li key={j} className="flex items-center justify-between">
                                <label className="flex items-center gap-3">
                                  <input
                                    type="checkbox"
                                    checked={selected.has(`${i}-${j}`)}
                                    onChange={() => toggle(`${i}-${j}`)}
                                    className="w-4 h-4 accent-accent rounded"
                                  />
                                  <span className="text-gray-200">{sname}</span>
                                </label>
                                <div className="text-accent">{sprice ? `₹${sprice}` : ''}</div>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>

              <div className="mt-4 flex items-center justify-between">
                <div className="text-sm text-gray-400">Selected total</div>
                <div className="text-xl font-semibold text-accent">₹{total}</div>
              </div>
            </div>
          )}

          <div className="mt-6">
            <Link
              to={{
                pathname: '/contact',
                search: `?serviceId=${encodeURIComponent(service.id)}&sel=${encodeURIComponent(Array.from(selected).join(','))}`
              }}
              state={{ serviceId: service.id, selectedFeatures: Array.from(selected) }}
              onClick={() => {
                try {
                  sessionStorage.setItem('booking_pref', JSON.stringify({ serviceId: service.id, selectedFeatures: Array.from(selected) }));
                } catch (e) { /* ignore */ }
              }}
              className="inline-block px-4 py-2 bg-accent text-black rounded-md"
            >
              Book Now
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default ServiceCard;
