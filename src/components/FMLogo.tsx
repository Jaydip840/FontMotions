import React from 'react';

interface FMLogoProps {
  className?: string;
}

/**
 * Animated layered FontMotions FM Claw Logo:
 * - Original brushed-steel metallic FM + glossy crimson claw slashes stay crisp
 * - Pre-blurred crimson red claw glow & pure white FM glow pulse continuously via GPU opacity
 */
export const FMLogo: React.FC<FMLogoProps> = ({ className = 'w-full h-full' }) => {
  return (
    <div className={`relative select-none pointer-events-none ${className}`}>
      {/* Layer 1: Pulsing crimson-red glow behind the claw slashes */}
      <img
        src="/fm-logo-claws-glow.png?v=3"
        alt=""
        aria-hidden
        draggable={false}
        className="absolute inset-0 w-full h-full object-contain fm-claw-glow-pulse will-change-[opacity]"
      />
      {/* Layer 2: Crisp crimson-red claw slashes & drips */}
      <img
        src="/fm-logo-claws.png?v=3"
        alt=""
        aria-hidden
        draggable={false}
        className="absolute inset-0 w-full h-full object-contain"
      />
      {/* Layer 3: Pulsing pure white glow around FM letters */}
      <img
        src="/fm-logo-text-glow.png?v=3"
        alt=""
        aria-hidden
        draggable={false}
        className="absolute inset-0 w-full h-full object-contain fm-text-glow-pulse will-change-[opacity]"
      />
      {/* Layer 4: Crisp original brushed-steel FM monogram */}
      <img
        src="/fm-logo-text.png?v=3"
        alt="FontMotions FM Logo"
        draggable={false}
        className="relative w-full h-full object-contain"
      />
    </div>
  );
};
