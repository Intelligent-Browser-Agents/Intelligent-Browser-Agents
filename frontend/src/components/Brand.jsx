import { Link } from "react-router-dom";
import mark from "../assets/brand/humani-mark.svg";

export function BrandMark({ className }) {
  return <img className={className} src={mark} alt="" width="34" height="34" />;
}

export default function Brand() {
  return (
    <Link className="site-brand" to="/" aria-label="Intelligent Browser Agents home">
      <BrandMark />
      <span>Intelligent Browser Agents</span>
    </Link>
  );
}
