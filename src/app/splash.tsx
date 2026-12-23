import logo from '../assets/brand/forge-logo-vertical.svg'

export function Splash() {
  return (
    <main className="splash">
      <img className="splash__logo" src={logo} alt="Forge" width={115} height={114} fetchPriority="high" />
    </main>
  )
}
