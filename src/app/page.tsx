import { ArrowRight, ArrowUpRight, Activity, ChartNoAxesCombined, Layers, Wallet } from "lucide-react";
import ThemeToggle from "@/components/theme/ThemeToggle";
import AssetMark from "@/components/market/AssetMark";
import { ASSETS } from "@/lib/market/publicMarketTypes";
import SubscribeForm from "@/components/SubscribeForm";

const app = "https://app.valuevisuals.io";

export default function Home() {
  return <>
    <header className="enterprise-header">
      <div className="enterprise-header-inner landing-header-inner">
        <a href="/" className="enterprise-brand" aria-label="Value Visuals home">
          <span className="enterprise-wordmark">value<span>visuals</span><b>.</b></span>
        </a>
        <div className="enterprise-header-right">
          <a className="landing-header-app" href={app}>Open app <ArrowUpRight size={15}/></a>
          <ThemeToggle/>
        </div>
      </div>
    </header>
    <main className="enterprise-main landing-main" id="main-content">
      <div className="landing-top">
        <section className="landing-intro" aria-labelledby="landing-title">
          <div className="enterprise-breadcrumb landing-kicker"><Activity size={14}/> NOISE <span>/</span> SIGNAL <span>/</span> VALUE</div>
          <h1 id="landing-title">See the signal.<br/>Find the value.</h1>
          <p className="landing-description">Independent market intelligence for cryptocurrencies, commodities, currencies, and global value assets. Explore global markets, compare asset performance, and visualize the value of what you hold.</p>
          <div className="landing-actions"><a className="btn-primary landing-launch" href={app}>Explore the app <ArrowRight size={17}/></a><span className="landing-action-note">Public markets. Private workspace.</span></div>
          <div className="landing-features" aria-label="Application features">
            <div><ChartNoAxesCombined size={18}/><span><strong>Market intelligence</strong><small>Prices, charts and trends</small></span></div>
            <div><Wallet size={18}/><span><strong>Portfolio visualization</strong><small>Holdings and performance</small></span></div>
          </div>
        </section>
        <SubscribeForm/>
      </div>
      <section className="enterprise-panel landing-coverage" aria-labelledby="coverage-title">
        <div className="landing-panel-header"><div><div className="panel-kicker"><Layers size={15}/> MARKET COVERAGE</div><h2 id="coverage-title">Markets we track</h2></div><a className="landing-text-link" href={`${app}/market-caps`}>Top 100 assets <ArrowUpRight size={14}/></a></div>
        <div className="landing-assets">
          {ASSETS.map(asset => <a className="landing-asset" href={`${app}/#${asset.id}`} key={asset.id}>
            <AssetMark asset={asset.id} size={38}/><span className="landing-asset-text"><strong>{asset.name}</strong><small>{asset.symbol} <span>·</span> {asset.category}</small></span><ArrowUpRight className="landing-asset-arrow" size={13}/>
          </a>)}
        </div>
        <div className="landing-coverage-footer"><span>Crypto and precious metals · USD, EUR, GBP</span><a className="landing-text-link" href={app}>View markets <ArrowRight size={13}/></a></div>
      </section>
      <footer className="enterprise-footer landing-footer"><span>© {new Date().getFullYear()} Value Visuals</span><span className="landing-footer-caption">Independent market intelligence · Informational and analytical insights</span><nav aria-label="Social links"><a href="https://github.com/value-visuals">GitHub</a><a href="https://x.com/value_visuals">X</a></nav></footer>
    </main>
  </>;
}
