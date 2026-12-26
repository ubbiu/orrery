"use client";
import { Bloom, EffectComposer, Noise, ToneMapping, Vignette } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";

/**
 * Loaded only on capable devices; phones use plain tone mapping and a CSS vignette.
 * There is no separate edge-smoothing pass: SMAA took a third of each frame on built-in graphics,
 * and the soft air around each world hides most edges anyway. Dedicated cards use multisampling.
 */
export default function Effects({ multisampling }: { multisampling: number }) {
  return (
    <EffectComposer multisampling={multisampling}>
      <Bloom mipmapBlur intensity={0.5} luminanceThreshold={0.9} luminanceSmoothing={0.3} radius={0.7} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.3} darkness={0.5} />
      <Noise blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.14} />
    </EffectComposer>
  );
}
