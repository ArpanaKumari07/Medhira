import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight } from "lucide-react";
import moment from "moment";
import AnimatedIcon from "../common/AnimatedIcon";
import AnalyticsCard from "./AnalyticsCard";

/* A card with a list of links. Items: { id, to, icon, title, detail, aside } */
export const LinkListCard = ({ title, items, empty, viewAll }) => (
  <AnalyticsCard
    title={title}
    action={
      viewAll && items.length > 0 ? (
        <Link to={viewAll} className="text-sm font-semibold text-primary hover:text-primary-dark">
          View all
        </Link>
      ) : null
    }
  >
    {items.length === 0 ? (
      <p className="text-sm text-neutral-400 leading-relaxed">{empty}</p>
    ) : (
      <ul className="-mx-2">
        {items.map(({ id, to, icon, title: name, detail, aside }) => (
          <li key={id}>
            <Link to={to} className="icon-host group flex items-center gap-3.5 p-2 rounded-xl hover:bg-neutral-800 transition-colors">
              <span className="icon-tile w-10 h-10">
                <AnimatedIcon name={icon} size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-ink truncate">{name}</span>
                <span className="block text-sm text-neutral-400 truncate">{detail}</span>
              </span>
              {aside ? (
                <span className="text-sm text-neutral-500 whitespace-nowrap">{aside}</span>
              ) : (
                <ChevronRight size={17} className="text-neutral-500 group-hover:text-primary transition-colors" />
              )}
            </Link>
          </li>
        ))}
      </ul>
    )}
  </AnalyticsCard>
);

/* The document opened most recently, as the page's main way back in. */
export const ContinueLearning = ({ document }) => (
  <Link
    to={`/documents/${document._id}`}
    className="icon-host group lift relative overflow-hidden flex items-center gap-5 rounded-2xl border border-primary/25 bg-gradient-to-r from-primary/[0.16] via-primary/[0.05] to-transparent p-5 sm:p-6"
  >
    <span className="icon-tile w-14 h-14 rounded-2xl">
      <AnimatedIcon name="documents" size={28} ambient />
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-sm font-medium text-primary">Continue learning</span>
      <span className="block font-display text-lg sm:text-xl font-bold text-ink truncate mt-0.5">{document.title}</span>
      {document.lastAccessed && (
        <span className="block text-sm text-neutral-400 mt-0.5">Opened {moment(document.lastAccessed).fromNow()}</span>
      )}
    </span>
    <span className="flex items-center justify-center w-11 h-11 rounded-full bg-primary text-on-primary shrink-0 transition-transform duration-300 group-hover:translate-x-1">
      <ArrowRight size={19} />
    </span>
  </Link>
);
