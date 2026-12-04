import dynamic from 'next/dynamic'

const LegacyRouterApp = dynamic(() => import('../../components/LegacyRouterApp'), {
  ssr: false,
})

export default function CatchAllLegacyRoute() {
  return <LegacyRouterApp />
}
