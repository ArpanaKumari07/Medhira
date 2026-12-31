import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import moment from "moment";
import toast from "react-hot-toast";
import AnimatedIcon from "../../components/common/AnimatedIcon";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import { SkeletonCardGrid, SkeletonStatCard } from "../../components/common/Spinner";
import ActivityChart from "../../components/dashboard/ActivityChart";
import AnalyticsCard from "../../components/dashboard/AnalyticsCard";
import FlashcardProgress from "../../components/dashboard/FlashcardProgress";
import QuizPerformanceChart from "../../components/dashboard/QuizPerformanceChart";
import StatCard from "../../components/dashboard/StatCard";
import { ContinueLearning, LinkListCard } from "../../components/dashboard/StudyLists";
import WeeklyConsistencyChart from "../../components/dashboard/WeeklyConsistencyChart";
import { useAuth } from "../../context/AuthContext";
import documentService from "../../services/documentService";
import flashcardService from "../../services/flashcardService";
import progressService from "../../services/progressService";
import studyPlannerService from "../../services/studyPlannerService";

const LIST_SIZE = 4;
const LOW_SCORE = 70;

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
const isReviewed = (card) => card.isReviewed === true || card.reviewCount > 0;

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 5) return "Good evening";
  if (hour < 12) return "Good morning";
  return hour < 18 ? "Good afternoon" : "Good evening";
};

const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
const rise = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.2, 0.7, 0.2, 1] } },
};

/** Decks with unseen cards, quizzes not taken yet, and quizzes with a low score. */
const getRevision = (sets, quizzes) => {
  const weakQuizzes = quizzes
    .filter((quiz) => quiz.completedAt && quiz.score < LOW_SCORE)
    .map((quiz) => ({
      id: quiz._id,
      to: `/quizzes/${quiz._id}/results`,
      icon: "quizzes",
      title: quiz.title,
      detail: `You scored ${quiz.score}%. Go through the answers`,
    }));
  const decks = sets
    .map((set) => ({ set, left: set.cards.filter((card) => !isReviewed(card)).length }))
    .filter(({ set, left }) => left > 0 && set.documentId)
    .map(({ set, left }) => ({
      id: set._id,
      to: `/documents/${set.documentId._id}/flashcards`,
      icon: "flashcards",
      title: set.documentId.title,
      detail: `${plural(left, "card")} not reviewed yet`,
    }));
  const newQuizzes = quizzes
    .filter((quiz) => !quiz.completedAt)
    .map((quiz) => ({
      id: quiz._id,
      to: `/quizzes/${quiz._id}`,
      icon: "quizzes",
      title: quiz.title,
      detail: "Ready to take",
    }));
  return [...weakQuizzes, ...decks, ...newQuizzes].slice(0, LIST_SIZE);
};

/** The first unfinished week of each study plan. */
const getUpcoming = (planners) =>
  planners
    .filter((planner) => planner.status === "ready")
    .map((planner) => ({ planner, week: planner.studyPlan.find((week) => !week.isCompleted) }))
    .filter(({ week }) => week)
    .slice(0, LIST_SIZE)
    .map(({ planner, week }) => ({
      id: planner._id,
      to: `/study-planner/${planner._id}`,
      icon: "planner",
      title: week.topics?.[0] || week.week,
      detail: `${week.week}, ${planner.title}`,
    }));

const getRecentActivity = ({ documents = [], quizzes = [] } = {}) =>
  [
    ...documents.map((doc) => ({
      id: doc._id,
      to: `/documents/${doc._id}`,
      icon: "documents",
      title: doc.title,
      detail: "Opened document",
      time: doc.lastAccessed,
    })),
    ...quizzes
      .filter((quiz) => quiz.completedAt)
      .map((quiz) => ({
        id: quiz._id,
        to: `/quizzes/${quiz._id}/results`,
        icon: "quizzes",
        title: quiz.title,
        detail: `Finished quiz, ${quiz.score}%`,
        time: quiz.completedAt,
      })),
  ]
    .filter((item) => item.time)
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .slice(0, LIST_SIZE)
    .map((item) => ({ ...item, aside: moment(item.time).fromNow() }));

const listOrEmpty = (result) => (result.status === "fulfilled" ? result.value?.data || [] : []);

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [library, setLibrary] = useState({ documents: [], sets: [], planners: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      // The lists are extras: if one fails, the rest of the dashboard still shows.
      const [dashboard, documents, sets, planners] = await Promise.allSettled([
        progressService.getDashboardData(),
        documentService.getDocuments(),
        flashcardService.getAllFlashcardSets(),
        studyPlannerService.getPlanners(),
      ]);

      if (dashboard.status === "fulfilled") setStats(dashboard.value.data);
      else toast.error("Failed to fetch dashboard data");

      setLibrary({ documents: listOrEmpty(documents), sets: listOrEmpty(sets), planners: listOrEmpty(planners) });
      setLoading(false);
    };

    load();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="space-y-3 mb-8">
          <div className="skeleton-line w-64 max-w-full h-9" />
          <div className="skeleton-line w-48 h-4" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <SkeletonStatCard key={i} />
          ))}
        </div>
        <SkeletonCardGrid count={3} cols="grid-cols-1 lg:grid-cols-3" />
      </div>
    );
  }

  if (!stats) {
    return (
      <EmptyState
        icon="dashboard"
        title="Your dashboard didn't load"
        description="Check that the server is running, then reload this page."
      />
    );
  }

  const { sets, documents, planners } = library;
  const quizzes = stats.recentActivity?.quizzes || [];
  const lastDocument = stats.recentActivity?.documents?.[0];
  const reviewed = stats.flashcardStats?.reviewedCards || 0;
  const unreviewed = stats.flashcardStats?.notReviewedCards || 0;
  const hasScores = stats.quizPerformance?.length > 0;

  let subtitle = "Add your first PDF to start studying.";
  if (unreviewed > 0) subtitle = `${plural(unreviewed, "card")} left to review. A few minutes is enough to start.`;
  else if (stats.totalFlashcards > 0) subtitle = "You've reviewed every card. A quiz is a good next step.";
  else if (stats.totalDocuments > 0) subtitle = "Turn a document into flashcards or a quiz to get going.";

  const statCards = [
    { title: "Documents", value: stats.totalDocuments || 0, icon: "documents", note: "in your library" },
    { title: "Flashcards", value: stats.totalFlashcards || 0, icon: "flashcards", note: `${reviewed} reviewed` },
    { title: "Quizzes", value: stats.totalQuizzes || 0, icon: "quizzes", note: "made from your documents" },
    {
      title: "Average score",
      value: stats.averageScore || 0,
      suffix: "%",
      icon: "score",
      note: hasScores ? "across finished quizzes" : "no finished quizzes yet",
    },
  ];

  const recentDocuments = documents.slice(0, LIST_SIZE).map((doc) => ({
    id: doc._id,
    to: `/documents/${doc._id}`,
    icon: "documents",
    title: doc.title,
    detail: `Added ${moment(doc.uploadDate).fromNow()}`,
  }));

  const recentDecks = sets
    .filter((set) => set.documentId)
    .slice(0, LIST_SIZE)
    .map((set) => ({
      id: set._id,
      to: `/documents/${set.documentId._id}/flashcards`,
      icon: "flashcards",
      title: set.documentId.title,
      detail: `${plural(set.cards.length, "card")}, made ${moment(set.createdAt).fromNow()}`,
    }));

  return (
    <Motion.div variants={container} initial="hidden" animate="show" className="max-w-7xl mx-auto space-y-5">
      <Motion.div variants={rise} className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 pb-3">
        <div className="min-w-0">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink break-words">
            {greeting()}
            {user?.username && (
              <>
                , <span className="text-primary">{user.username}</span>
              </>
            )}
          </h1>
          <p className="text-neutral-400 mt-2">{subtitle}</p>
        </div>
        <Button
          size="lg"
          onClick={() => navigate("/documents")}
          icon={<AnimatedIcon name="upload" size={18} strokeWidth={2.2} />}
          className="icon-host shrink-0"
        >
          Add Document
        </Button>
      </Motion.div>

      {lastDocument && (
        <Motion.div variants={rise}>
          <ContinueLearning document={lastDocument} />
        </Motion.div>
      )}

      <div className="grid grid-cols-1 min-[480px]:grid-cols-2 xl:grid-cols-4 gap-5">
        {statCards.map((stat) => (
          <Motion.div key={stat.title} variants={rise}>
            <StatCard {...stat} />
          </Motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Motion.div variants={rise} className="lg:col-span-2 min-w-0">
          <ActivityChart data={stats.studyActivity} />
        </Motion.div>
        <Motion.div variants={rise} className="min-w-0">
          <AnalyticsCard title="Quiz performance" subtitle="Your last 10 scores, oldest first">
            <QuizPerformanceChart data={stats.quizPerformance} />
          </AnalyticsCard>
        </Motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Motion.div variants={rise}>
          <LinkListCard
            title="Recommended revision"
            items={getRevision(sets, quizzes)}
            empty="Nothing to catch up on. New decks, untaken quizzes and low scores will appear here."
          />
        </Motion.div>
        <Motion.div variants={rise}>
          <LinkListCard
            title="Upcoming study tasks"
            items={getUpcoming(planners)}
            viewAll="/study-planner"
            empty="No open tasks. Upload a syllabus in Study Planner to get a week-by-week plan."
          />
        </Motion.div>
        <Motion.div variants={rise}>
          <AnalyticsCard title="Learning progress" subtitle="All your flashcards">
            <FlashcardProgress stats={stats.flashcardStats} />
          </AnalyticsCard>
        </Motion.div>
        <Motion.div variants={rise}>
          <AnalyticsCard title="Weekly consistency" subtitle="Reviews and quizzes from the last 7 days">
            <WeeklyConsistencyChart data={stats.weeklyConsistency} />
          </AnalyticsCard>
        </Motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Motion.div variants={rise} className="min-w-0">
          <LinkListCard
            title="Recently uploaded"
            items={recentDocuments}
            viewAll="/documents"
            empty="Documents you upload will show up here."
          />
        </Motion.div>
        <Motion.div variants={rise} className="min-w-0">
          <LinkListCard
            title="New flashcards"
            items={recentDecks}
            viewAll="/flashcards"
            empty="Decks you make will show up here."
          />
        </Motion.div>
        <Motion.div variants={rise} className="min-w-0">
          <LinkListCard
            title="Recent activity"
            items={getRecentActivity(stats.recentActivity)}
            empty="Open a document or finish a quiz to see it here."
          />
        </Motion.div>
      </div>
    </Motion.div>
  );
};

export default DashboardPage;
