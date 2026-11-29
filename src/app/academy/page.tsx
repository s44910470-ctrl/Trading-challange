import { MarketingShell } from "@/components/marketing-pages";
import { LearningHub } from "@/components/zuperior-portal";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
export default function AcademyPage(){return <MarketingShell active="Academy"><section className="marketing-page-hero"><div className="marketing-container"><span className="marketing-eyebrow"><i/> ZUPERIOR LEARNING HUB</span><h1>Build your edge.<br/><em>One lesson at a time.</em></h1><p>Practical, independent lessons on market fundamentals, chart reading, order types, position sizing and trade review.</p><Link href="/demo-trading/" className="header-cta large">Practise in the demo terminal <ArrowUpRight size={15}/></Link></div></section><section className="section-pad"><div className="marketing-container"><LearningHub/></div></section></MarketingShell>;}
