import "./a.css";
import "./game.css";
import "./workshop.css";
import "./study.css";
import "./terms.css";
import "./review.css";
import "./ct-study.css";
import "./shop-study.css";
import "./common-study.css";
import "./graphic-study.css";
import "./trainer-graphic.css";
import "./trainer-figures.css";
import "./study-figure-layout.css";
import "./course.css";
import "./home-studio.css";
import "./profile.css";
import "./ct-lobby.css";
import "./crafted-shelf.css";
import "./graphic-return.css";
import "./selected-state.css";
import "./reward-moments.css";
import "./companion.css";
// slider.css держим в main.css: его правила должны идти раньше стилей фигур
// из асинхронных чанков, иначе mini-css-extract сообщает о конфликте порядка.
import "../../components/ui/slider.css";

export default function VariantA({ study, ct, children }) {
  const classes = ["va", "va-grain", study && "va-study", ct && "ct-study"].filter(Boolean);
  return <div className={classes.join(" ")} data-testid="variant-a-root">{children}</div>;
}
