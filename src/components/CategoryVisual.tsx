import React from 'react';
import {
  Droplets,
  Heart,
  Leaf,
  Package,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';

interface CategoryVisualProps {
  categoryId: string;
  label: string;
}

export const CategoryVisual: React.FC<CategoryVisualProps> = ({ categoryId, label }) => {
  if (categoryId === 'sanitary-pads') {
    return (
      <div className="h-14 w-14 rounded-2xl overflow-hidden border border-[#E2D8EB] bg-white p-1.5 shadow-sm shrink-0">
        <img
          src="/products/senora-confidence.png"
          alt={label}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  if (categoryId === 'pantyliners') {
    return (
      <div className="h-14 w-14 rounded-2xl overflow-hidden border border-[#EADBC8] bg-white p-1.5 shadow-sm shrink-0">
        <img
          src="/products/freedom-panty.jpg"
          alt={label}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  if (categoryId === 'reusable-products' || categoryId === 'reusable-pads' || categoryId === 'period-underwear') {
    return (
      <div className="h-14 w-14 rounded-2xl overflow-hidden border border-[#C6DFD0] bg-[#EFF5F1] shadow-sm shrink-0">
        <img
          src="/src/assets/images/circular_eco_cotton_1795864109963.jpg"
          alt={label}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (categoryId === 'eco-friendly' || categoryId === 'kits-bundles') {
    return (
      <div className="h-14 w-14 rounded-2xl overflow-hidden border border-[#E2D8EB] bg-[#F5F2F8] shadow-sm shrink-0">
        <img
          src="/src/assets/images/hercare_eco_bundle_1795866678600.jpg"
          alt={label}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  if (categoryId === 'period-care-essentials') {
    return (
      <div className="h-14 w-14 rounded-2xl overflow-hidden border border-[#E2D8EB] bg-white p-1.5 shadow-sm shrink-0">
        <img
          src="/products/sirona-bags.jpg"
          alt={label}
          className="h-full w-full object-contain"
        />
      </div>
    );
  }

  if (categoryId === 'menstrual-cups' || categoryId === 'intimate-hygiene' || categoryId === 'personal-hygiene') {
    return (
      <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#F7F1FA] to-[#FDF0F4] border border-[#E2D8EB] flex items-center justify-center text-[#6D4C7D] shadow-sm shrink-0">
        <Droplets className="h-6 w-6" />
      </div>
    );
  }

  if (categoryId === 'pregnancy-postpartum' || categoryId === 'personal-care') {
    return (
      <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-[#FDF2F4] to-[#FAF0EC] border border-[#F3CCD5] flex items-center justify-center text-[#9E3249] shadow-sm shrink-0">
        <Heart className="h-6 w-6" />
      </div>
    );
  }

  if (categoryId === 'disposal-bags') {
    return (
      <div className="h-14 w-14 rounded-2xl bg-[#EFF5F1] border border-[#C6DFD0] flex items-center justify-center text-[#3D6B58] shadow-sm shrink-0">
        <Trash2 className="h-6 w-6" />
      </div>
    );
  }

  if (categoryId === 'tampons') {
    return (
      <div className="h-14 w-14 rounded-2xl bg-[#FAF6F0] border border-[#EADBC8] flex items-center justify-center text-[#7A543E] shadow-sm shrink-0">
        <Sparkles className="h-6 w-6" />
      </div>
    );
  }

  return (
    <div className="h-14 w-14 rounded-2xl bg-[#F5F2F8] border border-[#E8E2EE] flex items-center justify-center text-[#6D4C7D] shadow-sm shrink-0">
      {categoryId.includes('eco') ? <Leaf className="h-6 w-6" /> : categoryId.includes('pad') ? <ShieldCheck className="h-6 w-6" /> : <Package className="h-6 w-6" />}
    </div>
  );
};
