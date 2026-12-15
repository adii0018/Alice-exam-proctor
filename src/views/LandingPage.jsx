import { useState } from 'react'
import { MotionConfig } from 'motion/react'
import ClickSpark from '@/components/reactbits/official/ClickSpark'
import SmoothScrollProvider from '../components/landing/SmoothScrollProvider'
import StageChrome from '../components/landing/StageChrome'
import HeroLaptopStage from '../components/landing/HeroLaptopStage'
import ProductCylinderShowcase from '../components/landing/ProductCylinderShowcase'
import IsometricLayersSection from '../components/landing/IsometricLayersSection'
import IntegrationsPrivacySection from '../components/landing/IntegrationsPrivacySection'
import VoicesPricingFaqSection from '../components/landing/VoicesPricingFaqSection'
import ClosingLaptopFooter from '../components/landing/ClosingLaptopFooter'
import { ACCENT_PRESETS } from '../components/landing/stageThemeData'

export default function LandingPage() {
  const [accent, setAccent] = useState('jade')

  const currentPreset = ACCENT_PRESETS.find((p) => p.id === accent) || ACCENT_PRESETS[0]

  return (
    <MotionConfig reducedMotion="user">
      <SmoothScrollProvider>
        <ClickSpark
          sparkColor={currentPreset.swatch}
          sparkSize={11}
          sparkRadius={24}
          sparkCount={8}
          shape="star"
          glow={0.35}
        >
          <div
            data-accent={accent}
            className="alice-stage-theme dark relative min-h-screen overflow-x-clip"
          >
            <StageChrome accent={accent} onAccentChange={setAccent} />

            <main>
              <HeroLaptopStage preset={currentPreset} />

              {/* Overlapping Rounded Middle Canvas Sheet */}
              <div className="relative z-10 -mt-10 rounded-[32px] bg-[var(--background)] sm:rounded-[40px]">
                <ProductCylinderShowcase />
                <IsometricLayersSection />
                <IntegrationsPrivacySection accentHex={currentPreset.accent} />
                <VoicesPricingFaqSection />
              </div>

              <ClosingLaptopFooter preset={currentPreset} />
            </main>
          </div>
        </ClickSpark>
      </SmoothScrollProvider>
    </MotionConfig>
  )
}
