import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { usePulse } from '../../context/PulseContext';

export function FssaiBadge({ isVeg = true, size = 'sm' }) {
  const outer = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4';
  return (
    <span
      className={`${outer} rounded-[3px] border-[1.5px] flex items-center justify-center shrink-0 bg-white ${
        isVeg ? 'border-[#0F8A65]' : 'border-[#E43B4F]'
      }`}
      title={isVeg ? 'Vegetarian (FSSAI)' : 'Non-Vegetarian (FSSAI)'}
    >
      {isVeg ? (
        <span className={`${size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2'} rounded-full bg-[#0F8A65]`} />
      ) : (
        <span
          className="w-0 h-0 border-l-[3.5px] border-l-transparent border-r-[3.5px] border-r-transparent border-b-[6px] border-b-[#E43B4F]"
          aria-hidden="true"
        />
      )}
    </span>
  );
}

export default function SwiggyAddButton({
  item,
  source = 'food',
  disabled = false,
  className = ''
}) {
  const { cart, addToCart, decrementCartItem } = usePulse();
  const existing = cart.find((c) => c.id === item.id);
  const qty = existing?.qty || 0;

  if (qty > 0) {
    return (
      <div
        className={`inline-flex items-center justify-between h-[30px] min-w-[78px] rounded-lg bg-swiggy-white border border-swiggy-green/60 shadow-swiggy-card overflow-hidden ${className}`}
      >
        <button
          onClick={() => decrementCartItem(item.id)}
          className="px-2 h-full text-swiggy-green hover:bg-swiggy-green/10 transition-colors flex items-center justify-center"
          aria-label={`Remove one ${item.name}`}
        >
          <Minus className="w-3 h-3 stroke-[2.8]" />
        </button>
        <span className="font-display font-extrabold text-[11.5px] text-swiggy-green tabular-nums select-none">
          {qty}
        </span>
        <button
          onClick={() => addToCart(item, { source, bypassGravyGuard: true, skipStashDecrement: true })}
          className="px-2 h-full text-swiggy-green hover:bg-swiggy-green/10 transition-colors flex items-center justify-center"
          aria-label={`Add one more ${item.name}`}
        >
          <Plus className="w-3 h-3 stroke-[2.8]" />
        </button>
      </div>
    );
  }

  return (
    <button
      disabled={disabled}
      onClick={() => addToCart(item, { source })}
      className={`h-[30px] min-w-[78px] px-3 rounded-lg font-display font-extrabold text-[11.5px] tracking-wide transition-all shadow-swiggy-card active:scale-95 flex items-center justify-center gap-0.5 ${
        disabled
          ? 'bg-swiggy-surface text-swiggy-slate cursor-not-allowed border border-transparent'
          : 'bg-swiggy-white border border-swiggy-charcoal/15 text-swiggy-green hover:bg-swiggy-green hover:text-white hover:border-swiggy-green'
      } ${className}`}
    >
      ADD
    </button>
  );
}
