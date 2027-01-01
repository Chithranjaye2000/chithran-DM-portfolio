"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Expand,
  Languages,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { jobs, metrics } from "@/data/content";
import { creatives } from "@/data/media";
import PortfolioDialog from "./PortfolioDialog";
import Lightbox from "./Lightbox";

const designs = ["vitamin-c", "crystal-ball", "lavender"].flatMap((id) =>
  creatives.filter((item) => item.id === id),
);
const tags = [
  "Social Media Marketing",
  "Meta Ads",
  "Creative Strategy",
  "AI Content Creation",
  "Performance Reporting",
];
const [agency] = jobs;
const [, conversations, spend, impressions, , cost] = metrics;
const highlights = [
  conversations,
  impressions,
  ["Cost per Conversation", cost[1]],
];
const workflow = [
  "Content planning",
  "Creative development",
  "Campaign collaboration",
  "Performance monitoring",
  "Reporting & insights",
];

function Results({ compact = false }: { compact?: boolean }) {
  return (
    <dl className={compact ? "case-highlights" : "case-results"}>
      {(compact ? highlights : metrics).map(([label, value]) => (
        <div className={compact ? undefined : "glass"} key={label}>
          <dt>{label}</dt>
          <dd className="gradient">
            {compact ? (
              <>
                <span aria-hidden data-figure={value}>
                  {value}
                </span>
                <span className="sr-only">{value}</span>
              </>
            ) : (
              value
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Chapter({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="chapter">
      <h4>
        <span className="tag">{number}</span>
        {title}
      </h4>
      {children}
    </section>
  );
}

function DesignGallery() {
  const [index, setIndex] = useState<number | null>(null);
  const selected = index === null ? null : designs[index];
  return (
    <div className="case-gallery">
      {designs.map((item, i) => (
        <button
          key={item.id}
          aria-label={"Enlarge " + item.title}
          aria-haspopup="dialog"
          onClick={(e) => {
            e.currentTarget.focus({ preventScroll: true });
            setIndex(i);
          }}
        >
          <img
            src={item.thumb ?? item.src}
            alt={item.alt}
            width={item.width}
            height={item.height}
            loading="lazy"
          />
          <Expand size={30} />
        </button>
      ))}
      {selected && (
        <Lightbox
          image={selected}
          alt={selected.alt}
          title={selected.title}
          close={() => setIndex(null)}
          step={(direction) =>
            setIndex((i) =>
              i === null
                ? null
                : (i + direction + designs.length) % designs.length,
            )
          }
        />
      )}
    </div>
  );
}

function CaseDetails() {
  return (
    <>
      <Chapter number="01" title="Project Overview">
        <dl className="case-facts">
          {[
            ["Brand", "Fancy Plaza"],
            ["Industry", "Beauty & Personal Care"],
            ["Agency", agency.company],
            ["Platform", "Meta Ads"],
            ["My role", agency.title],
            ["Experience period", agency.dates],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <p>
          Fancy Plaza is a retail business offering cosmetics, beauty and
          personal care products, salon equipment and other lifestyle products.
          Through CeyTech Solutions, I contributed to its digital marketing
          activities by planning content, creating promotional materials and
          supporting paid social media campaigns.
        </p>
      </Chapter>
      <Chapter number="02" title="Business Challenge">
        <p>
          The marketing challenge was to communicate product benefits clearly,
          attract attention in competitive social media feeds and encourage
          potential customers to start conversations about products.
        </p>
      </Chapter>
      <Chapter number="03" title="Marketing Objectives">
        <ul>
          <li>
            Make products easier to discover and build recognition for Fancy
            Plaza.
          </li>
          <li>
            Publish engaging product content consistently across social
            channels.
          </li>
          <li>
            Encourage inquiries while keeping the cost per conversation low.
          </li>
        </ul>
      </Chapter>
      <Chapter number="04" title="Target Audience">
        <p>
          The creative work was intended for Sri Lankan beauty and skincare
          enthusiasts, people shopping for hair and personal care products, and
          salon professionals. The specific audience settings in Meta Ads are
          unverified.
        </p>
      </Chapter>
      <Chapter number="05" title="Content Strategy">
        <ul className="strategy-list">
          <li>
            <Languages />
            Plan weekly posts in Sinhala and English around customer questions.
          </li>
          <li>
            <Sparkles />
            Use product ads, educational posts and AI-assisted visuals to
            explain a benefit or highlight an offer.
          </li>
          <li>
            <MessageCircle />
            Give customers a clear next step, such as messaging the shop about a
            product.
          </li>
        </ul>
      </Chapter>
      <Chapter number="06" title="Creative Approach">
        <p>
          I kept the product at the center of each design. In the Beauty Crystal
          Ball ad, blue light and cool tones suggest how the product feels. For
          the vitamin C serum, orange slices draw attention to the ingredient.
        </p>
        <DesignGallery />
        <p>
          I paired benefit-focused captions with promotional graphics and used
          AI to develop images and storyboards for short video ads. I kept the
          brand’s colors and typography consistent across formats.
        </p>
      </Chapter>
      <Chapter number="07" title="Campaign Execution">
        <ol className="case-flow">
          {workflow.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p>
          I planned the weekly schedule, created ads and managed social posts. I
          supported the CeyTech team on four Meta Ads campaigns, helped boost
          posts and monitored performance. I prepared daily summaries, weekly
          updates and campaign reports.
        </p>
      </Chapter>
      <Chapter number="08" title="Results & Insights">
        <p>
          Across four Meta Ads campaigns, the team generated {conversations[1]}{" "}
          messaging conversations with a total advertising spend of {spend[1]},
          averaging approximately {cost[1]} per conversation.
        </p>
        <Results />
        <p className="case-disclosure">
          Combined results from four Meta Ads campaigns managed collaboratively
          with the CeyTech Solutions team. Campaign reach is summed across
          campaigns and may include overlapping audiences.
        </p>
      </Chapter>
      <Chapter number="09" title="My Contribution">
        <ul>
          <li>
            I managed Facebook, Instagram and TikTok, planned the content
            calendar and scheduled posts.
          </li>
          <li>
            I designed product ads, wrote promotional captions, developed
            storyboards and created AI visuals and video ads.
          </li>
          <li>
            I worked with the campaign team to monitor delivery and report
            results.
          </li>
        </ul>
      </Chapter>
      <Chapter number="10" title="Lessons Learned">
        <p>
          I learned to start with the campaign goal and choose one product
          benefit to explain clearly. AI tools can help me try different ideas
          quickly before producing a full ad.
        </p>
        <p>
          Regular monitoring helps me decide what to test next. I evaluate
          messaging costs against the inquiry objective and would need separate
          sales records to measure purchases.
        </p>
      </Chapter>
    </>
  );
}

export default function CaseStudy() {
  const [open, setOpen] = useState(false);
  return (
    <section id="case-studies" className="block-section">
      <div className="frame">
        <p className="eyebrow">Marketing Case Studies</p>
        <h2>
          Strategy Behind the <span className="gradient">Results.</span>
        </h2>
        <p className="lead">
          Explore how I combine creative thinking, audience insights and
          campaign execution to support real-world marketing objectives.
        </p>
        <article className="case-feature glass">
          <div className="case-art" aria-hidden>
            {designs.map(({ id, src, width, height }) => (
              <img
                key={id}
                src={src}
                width={width}
                height={height}
                loading="lazy"
                alt=""
              />
            ))}
          </div>
          <div className="case-copy">
            <div className="case-brand">
              <span className="tag">Case study 01</span>Fancy Plaza
            </div>
            <p>Beauty & Personal Care · {agency.company}</p>
            <h3>Turning Creative Content into Customer Conversations</h3>
            <p>
              Working with the CeyTech Solutions team, I supported Fancy
              Plaza&apos;s digital marketing activities through social media
              management, product advertising, AI-powered creative production
              and Meta advertising campaigns.
            </p>
            <ul className="case-tags">
              {tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
            <div className="tag">Team results</div>
            <Results compact />
            <button
              className="cta primary"
              aria-haspopup="dialog"
              onClick={(e) => {
                e.currentTarget.focus({ preventScroll: true });
                setOpen(true);
              }}
            >
              View Full Case Study <ArrowRight size={19} />
            </button>
          </div>
        </article>
      </div>
      {open && (
        <PortfolioDialog
          label="Fancy Plaza case study"
          heading={
            <h3>
              Fancy Plaza <span className="tag"> / Case study 01</span>
            </h3>
          }
          onDismiss={() => setOpen(false)}
        >
          {(close) => (
            <div className="case-body">
              <CaseDetails />
              <div className="flex flex-wrap gap-3">
                <button className="cta primary" onClick={() => close("work")}>
                  Explore Creative Work <ArrowRight size={18} />
                </button>
                <button
                  className="cta secondary"
                  onClick={() => close("contact")}
                >
                  Let’s Talk <ArrowUpRight size={18} />
                </button>
              </div>
            </div>
          )}
        </PortfolioDialog>
      )}
    </section>
  );
}
