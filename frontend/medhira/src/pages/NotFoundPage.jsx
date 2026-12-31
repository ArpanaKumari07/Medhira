import { Link } from "react-router-dom";
import AnimatedIcon from "../components/common/AnimatedIcon";

const NotFoundPage = () => (
  <main className="relative overflow-hidden min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center">
    <div className="ambient w-[600px] h-[600px]" aria-hidden="true" />
    <span className="icon-tile w-20 h-20 rounded-3xl"><AnimatedIcon name="documents" size={38} ambient /></span>
    <h1 className="relative text-3xl font-bold text-ink mt-4">This page doesn't exist</h1>
    <p className="relative text-neutral-400">The link may be old, or the address may have a typo.</p>
    <Link to="/" className="relative font-semibold text-primary hover:text-primary-dark">
      Go to the home page
    </Link>
  </main>
);

export default NotFoundPage;
