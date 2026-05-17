import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Command,
  Heart,
  LayoutGrid,
  ListFilter,
  Menu,
  Minus,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Sun,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { products } from "./data/products.js";
import "./App.css";

const localImage = (file) => `/images/generated/${file}.svg`;

const img = (id, w = 1600) =>
  `https://images.unsplash.com/${id}?q=86&w=${w}&auto=format&fit=crop`;

const money = (value) => `$${Number(value).toLocaleString("en-US")}`;

const navItems = [
  { label: "Menswear", route: "shop", params: { audience: "Menswear" } },
  { label: "Womenswear", route: "shop", params: { audience: "Womenswear" } },
  { label: "Everything else", route: "shop", params: { audience: "Everything else" } },
  { label: "Sale", route: "sale" },
];

const designers = [
  "All designers",
  "032c",
  "1017 ALYX 9SM",
  "A-COLD-WALL*",
  "A.P.C.",
  "Acne Studios",
  "AMIRI",
  "Auralee",
  "Balenciaga",
  "Bode",
  "Fear of God",
  "Jil Sander",
  "Lemaire",
  "Rick Owens",
  "Rivington Roi Rebis",
  "Wales Bonner",
  "Willy Chavarria",
];

const categories = ["All", "Outerwear", "Tops", "Bottoms", "Denim", "Shoes", "Accessories"];
const colors = ["All colors", "Black", "Grey", "Brown", "Indigo", "Orange", "White", "Cream"];
const sizes = ["All sizes", "XS", "S", "M", "L", "XL", "40", "41", "42", "43", "44", "One size"];

const editorials = [
  {
    kicker: "Seasonal edit",
    title: "New Season",
    subtitle: "A refined edit of directional fashion, luxury essentials, and emerging designers.",
    cta: "Shop the edit",
    image: img("photo-1511556820780-d912e42b4980", 2400),
  },
  {
    kicker: "New capsule",
    title: "Uniform",
    subtitle: "Oversized fleece, washed leather, sharp footwear, and minimal accessories.",
    cta: "New arrivals",
    image: img("photo-1515886657613-9f3515b0c78f", 2400),
  },
  {
    kicker: "Shop the story",
    title: "Soft armor",
    subtitle: "Leather, denim, cotton, and nylon styled as one restrained wardrobe.",
    cta: "Read editorial",
    image: img("photo-1496747611176-843222e1e57c", 2400),
  },
];

const intentCards = [
  {
    title: "New arrivals",
    copy: "Fresh drops, editorially sequenced.",
    route: "shop",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Available in my size",
    copy: "Pre-filtered around a saved profile.",
    route: "shop",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Shop the story",
    copy: "Campaign mood, directly shoppable.",
    route: "editorial",
    image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Sale selection",
    copy: "Discounted pieces with return status.",
    route: "sale",
    image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=80",
  },
];

const defaultFilters = {
  audience: "All",
  category: "All",
  color: "All colors",
  size: "All sizes",
  designer: "All designers",
  sort: "curated",
  saleOnly: false,
  mySize: false,
  query: "",
};


function handleImageError(event) {
  event.currentTarget.style.opacity = "0";
  event.currentTarget.parentElement?.classList.add("image-failed");
}

function classNames(...items) {
  return items.filter(Boolean).join(" ");
}

function discount(product) {
  if (!product.compareAt) return 0;
  return Math.round(((product.compareAt - product.price) / product.compareAt) * 100);
}

function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // localStorage may be blocked in privacy mode.
    }
  }, [key, value]);

  return [value, setValue];
}


function productUrl(product) {
  return `/product/${product.id}`;
}

function routeToPath(route) {
  if (route.name === "home") return "/";
  if (route.name === "shop") {
    const params = new URLSearchParams(route.params || {});
    const query = params.toString();
    return `/shop${query ? `?${query}` : ""}`;
  }
  if (route.name === "sale") return "/sale";
  if (route.name === "search") return "/search";
  if (route.name === "editorial") return "/editorial/the-quiet-storefront";
  if (route.name === "wishlist") return "/wishlist";
  if (route.name === "bag") return "/bag";
  if (route.name === "checkout") return "/checkout";
  if (route.name === "account") return "/account";
  if (route.name === "product" && route.product) return productUrl(route.product);
  return "/";
}

function routeFromLocation() {
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  if (path === "/" || path === "") return { name: "home" };
  if (path === "/shop") return { name: "shop", params: Object.fromEntries(params) };
  if (path === "/sale") return { name: "sale" };
  if (path === "/search") return { name: "search" };
  if (path.startsWith("/editorial")) return { name: "editorial" };
  if (path === "/wishlist") return { name: "wishlist" };
  if (path === "/bag") return { name: "bag" };
  if (path === "/checkout") return { name: "checkout" };
  if (path === "/account") return { name: "account" };
  if (path.startsWith("/product/")) {
    const id = decodeURIComponent(path.split("/").pop());
    const product = products.find((item) => item.id === id);
    return product ? { name: "product", product } : { name: "not-found" };
  }
  return { name: "not-found" };
}






function normalizeRouteTarget(target) {
  if (target && typeof target === "object") {
    if (target.name) return target.name;
    if (target.route) return target.route;
  }

  if (typeof target !== "string") return "home";

  const clean = target.replace(/^\/+/, "").split("?")[0];

  if (!clean) return "home";
  if (clean === "editorial/the-quiet-storefront") return "editorial";
  if (clean === "new-arrivals") return "shop";

  return clean;
}

function parseRoutePayload(target, payload = {}) {
  if (target && typeof target === "object") {
    if (target.params) return { ...payload, params: target.params };
    return payload;
  }

  if (typeof target !== "string" || !target.includes("?")) {
    return payload;
  }

  const queryString = target.split("?")[1];
  const params = { ...(payload.params || {}) };

  new URLSearchParams(queryString).forEach((value, key) => {
    if (key === "audience") params.audience = value.replace(/\+/g, " ");
    if (key === "mySize") params.mySize = value === "true";
    if (key === "saleOnly") params.saleOnly = value === "true";
  });

  return { ...payload, params };
}

export default function App() {
  const [route, setRoute] = useState(() => routeFromLocation());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [quickView, setQuickView] = useState(null);
  const [toast, setToast] = useState(null);
  const [infoPanel, setInfoPanel] = useState(null);
  const [theme, setTheme] = useLocalStorage("lux-theme", "light");
  const [bag, setBag] = useLocalStorage("lux-bag", []);
  const [wishlist, setWishlist] = useLocalStorage("lux-wishlist", []);
  const [recent, setRecent] = useLocalStorage("lux-recent", []);

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    function handlePopState() {
      setRoute({ name: normalizeRouteTarget(window.location.pathname), params: {} });
    }

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(routeFromLocation());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      const key = event.key.toLowerCase();
      if ((event.metaKey || event.ctrlKey) && key === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (event.key === "Escape") {
        setCommandOpen(false);
        setQuickView(null);
        setDrawerOpen(false);
        setFilterDrawerOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function notify(message) {
    setToast(message);
    window.clearTimeout(notify.timer);
    notify.timer = window.setTimeout(() => setToast(null), 2200);
  }

  function go(name, payload = {}) {
    const routeName = normalizeRouteTarget(name);
    const nextPayload = parseRoutePayload(name, payload);

    setRoute({ name: routeName, ...nextPayload });
    const urlPath = routeName === "home" ? "/" : `/${routeName}`;
    if (window.location.pathname !== urlPath) {
      window.history.pushState({}, "", urlPath);
    }

    setDrawerOpen(false);
    setFilterDrawerOpen(false);
    setCommandOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openProduct(product) {
    setRecent((items) => [product.id, ...items.filter((id) => id !== product.id)].slice(0, 6));
    go("product", { product });
  }

  function toggleWishlist(product) {
    setWishlist((items) =>
      items.includes(product.id) ? items.filter((id) => id !== product.id) : [...items, product.id]
    );
    notify(wishlist.includes(product.id) ? "Removed from wishlist" : "Saved to wishlist");
  }

  function addToBag(product, size, quantity = 1) {
    setBag((items) => {
      const existing = items.find((item) => item.product.id === product.id && item.size === size);
      if (existing) {
        return items.map((item) =>
          item.product.id === product.id && item.size === size
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...items, { product, size, quantity }];
    });
    notify(`${product.name} added to bag`);
  }

  function updateQuantity(productId, size, quantity) {
    setBag((items) =>
      items
        .map((item) => (item.product.id === productId && item.size === size ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromBag(productId, size) {
    setBag((items) => items.filter((item) => item.product.id !== productId || item.size !== size));
    notify("Removed from bag");
  }

  const bagCount = bag.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = wishlist.length;

  return (
    <main className="app">
      <motion.div className="scroll-progress" style={{ scaleX: progress }} />
      <AnnouncementBar />
      <Header
        route={route.name}
        go={go}
        openDrawer={() => setDrawerOpen(true)}
        openCommand={() => setCommandOpen(true)}
        bagCount={bagCount}
        wishlistCount={wishlistCount}
        theme={theme}
        toggleTheme={() => setTheme(theme === "light" ? "dark" : "light")}
      />

      <Drawer open={drawerOpen} close={() => setDrawerOpen(false)} go={go} />
      <CommandPalette open={commandOpen} close={() => setCommandOpen(false)} go={go} openProduct={openProduct} />

      <AnimatePresence mode="wait">
        <motion.div
          key={`${route.name}-${route.product?.id || route.filters?.audience || ""}`}
          initial={{ opacity: 0, y: 18, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -18, filter: "blur(10px)" }}
          transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        >
          {route.name === "home" && (
            <Home go={go} openProduct={openProduct} wishlist={wishlist} toggleWishlist={toggleWishlist} />
          )}
          {route.name === "shop" && (
            <Shop
              initialFilters={route.params}
              openProduct={openProduct}
              openQuickView={setQuickView}
              wishlist={wishlist}
              toggleWishlist={toggleWishlist}
              filterDrawerOpen={filterDrawerOpen}
              setFilterDrawerOpen={setFilterDrawerOpen}
            />
          )}
          {route.name === "sale" && (
            <Shop
              sale
              openProduct={openProduct}
              openQuickView={setQuickView}
              wishlist={wishlist}
              toggleWishlist={toggleWishlist}
              filterDrawerOpen={filterDrawerOpen}
              setFilterDrawerOpen={setFilterDrawerOpen}
            />
          )}
          {route.name === "search" && (
            <SearchPage
              openProduct={openProduct}
              openQuickView={setQuickView}
              wishlist={wishlist}
              toggleWishlist={toggleWishlist}
            />
          )}
          {route.name === "editorial" && (
            <Editorial
              go={go}
              openProduct={openProduct}
              wishlist={wishlist}
              toggleWishlist={toggleWishlist}
            />
          )}
          {route.name === "wishlist" && (
            <Wishlist
              ids={wishlist}
              go={go}
              openProduct={openProduct}
              toggleWishlist={toggleWishlist}
              openQuickView={setQuickView}
            />
          )}
          {route.name === "bag" && (
            <Bag
              bag={bag}
              go={go}
              updateQuantity={updateQuantity}
              removeFromBag={removeFromBag}
            />
          )}
          {route.name === "checkout" && <Checkout bag={bag} go={go} notify={notify} clearBag={() => setBag([])} />}
          {route.name === "account" && <Account recent={recent} wishlist={wishlist} go={go} openProduct={openProduct} />}
          {route.name === "not-found" && <NotFound go={go} />}
          {route.name === "product" && route.product && (
            <Product
              product={route.product}
              go={go}
              openProduct={openProduct}
              addToBag={addToBag}
              wishlist={wishlist}
              toggleWishlist={toggleWishlist}
              recent={recent}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <QuickView
        product={quickView}
        close={() => setQuickView(null)}
        openProduct={openProduct}
        addToBag={addToBag}
        wishlist={wishlist}
        toggleWishlist={toggleWishlist}
      />
      <CookieConsent />
      <Toast message={toast} />
      <Footer go={go} openPanel={setInfoPanel} />
      <InfoPanel panel={infoPanel} close={() => setInfoPanel(null)} />
    </main>
  );
}

function AnnouncementBar() {
  return (
    <div className="announcement">
      <span>Private sale access now live</span>
      <span>Express delivery estimate: 2–5 days</span>
      <span>Authenticity guaranteed</span>
    </div>
  );
}

function Header({ route, go, openDrawer, openCommand, bagCount, wishlistCount, theme, toggleTheme }) {
  const transparent = route === "home";

  return (
    <header className={classNames("header", transparent && "header--transparent")}>
      <nav className="header__nav">
        {navItems.map((item) => (
          <button key={item.label} onClick={() => go(item.route, item.params ? { params: item.params } : {})}>
            {item.label}
          </button>
        ))}
      </nav>

      <button className="header__menu" onClick={openDrawer} aria-label="Open menu">
        <Menu size={19} />
      </button>

      <button className="header__logo" onClick={() => go("home")}>
        SSENSE
      </button>

      <nav className="header__utility">
        <button onClick={openCommand} className="command-trigger" aria-label="Open command search">
          <Command size={14} />
          <span>Search</span>
          <kbd>⌘K</kbd>
        </button>
        <button onClick={toggleTheme} aria-label="Toggle theme" className="icon-button">
          {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
        </button>
        <button className="desktop" onClick={() => go("account")}>Account</button>
        <button className="desktop" onClick={() => go("wishlist")}>
          Wishlist ({wishlistCount})
        </button>
        <button className="header__bag" onClick={() => go("bag")}>
          <ShoppingBag size={15} />
          <span>Bag ({bagCount})</span>
        </button>
      </nav>
    </header>
  );
}

function Drawer({ open, close, go }) {
  const links = [
    ["home", "Home"],
    ["shop", "Shop all"],
    ["sale", "Sale"],
    ["editorial", "Editorial"],
    ["wishlist", "Wishlist"],
    ["account", "Account"],
    ["search", "Search"],
  ];

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button
            className="drawer-scrim"
            onClick={close}
            aria-label="Close menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            className="drawer"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="drawer__top">
              <button onClick={() => go("home")}>SSENSE</button>
              <button onClick={close} aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            <nav>
              {links.map(([to, label]) => (
                <button key={to} onClick={() => go(to)}>
                  {label}
                  <ArrowRight size={15} />
                </button>
              ))}
            </nav>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Home({ go, openProduct, wishlist, toggleWishlist }) {
  const [slide, setSlide] = useState(0);
  const active = editorials[slide];
  const { scrollYProgress } = useScroll();
  const heroY = useTransform(scrollYProgress, [0, 0.45], [0, 170]);
  const heroScale = useTransform(scrollYProgress, [0, 0.45], [1, 1.08]);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % editorials.length), 6500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      <section className="hero">
        <motion.div className="hero__visual" style={{ y: heroY, scale: heroScale }}>
          <AnimatePresence mode="wait">
            <motion.img
              key={active.image}
              src={active.image}
              alt=""
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </AnimatePresence>
        </motion.div>
        <div className="hero__shade" />

        <div className="hero__content">
          <motion.p className="eyebrow" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            {active.kicker}
          </motion.p>
          <motion.h1 initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }}>
            {active.title}
          </motion.h1>
          <motion.span initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}>
            {active.subtitle}
          </motion.span>
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}>
            <button className="button button--light" onClick={() => go("shop")}>
              {active.cta}
            </button>
            <button className="button button--ghost" onClick={() => go("editorial")}>
              View editorial
            </button>
          </motion.div>
        </div>

        <div className="hero__meta">
          <span>01</span>
          <div>
            {editorials.map((item, index) => (
              <button
                key={item.title}
                className={index === slide ? "active" : ""}
                onClick={() => setSlide(index)}
                aria-label={`Show ${item.title}`}
              />
            ))}
          </div>
          <span>03</span>
        </div>

        <div className="hero__controls">
          <button onClick={() => setSlide((slide + editorials.length - 1) % editorials.length)} aria-label="Previous slide">
            <ArrowLeft size={17} />
          </button>
          <button onClick={() => setSlide((slide + 1) % editorials.length)} aria-label="Next slide">
            <ArrowRight size={17} />
          </button>
        </div>
      </section>

      <section className="intent-section">
        <div className="section-heading">
          <div>
            <p className="label">Start browsing</p>
            <h2>Shop by mood</h2>
          </div>
          <p>Curated paths into new arrivals, saved-size browsing, editorial styling, and sale selections.</p>
        </div>
        <div className="intent-grid">
          {intentCards.map((card, index) => (
            <motion.button
              key={card.title}
              onClick={() => go(card.route)}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.06, duration: 0.5 }}
            >
              <img src={card.image} alt="" loading="lazy" onError={handleImageError} />
              <span>{card.title}</span>
              <em>{card.copy}</em>
            </motion.button>
          ))}
        </div>
      </section>

      <section className="marquee">
        <div>
          <span>NEW ARRIVALS</span>
          <span>RUNWAY EDIT</span>
          <span>PRIVATE SALE</span>
          <span>CURATED LUXURY</span>
          <span>NEW ARRIVALS</span>
          <span>RUNWAY EDIT</span>
        </div>
      </section>

      <section className="story-split">
        <motion.div
          initial={{ opacity: 0, x: -36 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="label">Shop the story</p>
          <h2>Commerce with silence and scale.</h2>
          <p>
            A product-first storefront with campaign scale, warm concrete tones, oversized spacing, precise typography,
            saved states, quick view, persistent bag, and responsive filtering.
          </p>
          <button className="button button--dark" onClick={() => go("editorial")}>
            Read the story
          </button>
        </motion.div>
        <motion.figure
          initial={{ opacity: 0, x: 36 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-120px" }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <img src={editorials[2].image} alt="" loading="lazy" onError={handleImageError} />
          <figcaption>Leather / Fleece / Utility / Denim</figcaption>
        </motion.figure>
      </section>

      <FeatureBand />

      <section className="product-section">
        <div className="section-title">
          <div>
            <p className="label">Selected product</p>
            <h2>New arrivals</h2>
          </div>
          <button onClick={() => go("shop")}>View all</button>
        </div>
        <div className="product-grid">
          {products.slice(0, 8).map((product, index) => (
            <ProductCard
              key={product.id}
              product={product}
              openProduct={openProduct}
              index={index}
              wishlist={wishlist}
              toggleWishlist={toggleWishlist}
            />
          ))}
        </div>
      </section>
    </>
  );
}

function FeatureBand() {
  const items = [
    ["Verified", "Authenticated luxury products with clear return state."],
    ["Responsive", "Mobile filter drawer, sticky buy bar, and touch-first galleries."],
    ["Persistent", "Bag, wishlist, and theme stay saved in localStorage."],
  ];

  return (
    <section className="feature-band">
      {items.map(([title, copy], index) => (
        <motion.article
          key={title}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.06 }}
        >
          <Sparkles size={18} />
          <h3>{title}</h3>
          <p>{copy}</p>
        </motion.article>
      ))}
    </section>
  );
}

function Shop({
  sale = false,
  initialFilters = {},
  openProduct,
  openQuickView,
  wishlist,
  toggleWishlist,
  filterDrawerOpen,
  setFilterDrawerOpen,
}) {
  const [filters, setFilters] = useState({ ...defaultFilters, ...initialFilters, saleOnly: sale });
  const [view, setView] = useState("grid");

  useEffect(() => {
    if (initialFilters && Object.keys(initialFilters).length > 0) {
      setFilters((current) => ({ ...current, ...initialFilters, saleOnly: sale || initialFilters?.saleOnly || current.saleOnly }));
    }
  }, [initialFilters, sale]);

  useEffect(() => {
    setFilters((current) => ({ ...current, ...initialFilters, saleOnly: sale || current.saleOnly }));
  }, [sale, initialFilters]);

  const list = useMemo(() => {
    let output = products.filter(Boolean);
    if (sale || filters.saleOnly) output = output.filter((item) => item.compareAt);
    if (filters.audience !== "All") output = output.filter((item) => item?.audience === filters.audience);
    if (filters.category !== "All") output = output.filter((item) => item?.category === filters.category);
    if (filters.color !== "All colors") output = output.filter((item) => item?.color === filters.color);
    if (filters.size !== "All sizes") output = output.filter((item) => Array.isArray(item?.sizes) && item.sizes.includes(filters.size));
    if (filters.designer !== "All designers") output = output.filter((item) => item?.designer === filters.designer);
    if (filters.mySize) output = output.filter((item) => Array.isArray(item?.sizes) && (item.sizes.includes("M") || item.sizes.includes("42") || item.sizes.includes("One size")));
    if (filters.query.trim()) {
      const q = filters.query.toLowerCase();
      output = output.filter((item) => `${item.designer} ${item.name} ${item.category} ${item.color} ${item.fit} ${item.material}`.toLowerCase().includes(q));
    }
    if (filters.sort === "low") output.sort((a, b) => a.price - b.price);
    if (filters.sort === "high") output.sort((a, b) => b.price - a.price);
    if (filters.sort === "sale") output.sort((a, b) => discount(b) - discount(a));
    if (filters.sort === "rating") output.sort((a, b) => b.rating - a.rating);
    return output;
  }, [sale, filters]);

  const activeChips = [
    filters.audience !== "All" && filters.audience,
    filters.category !== "All" && filters.category,
    filters.color !== "All colors" && filters.color,
    filters.size !== "All sizes" && filters.size,
    filters.designer !== "All designers" && filters.designer,
    filters.mySize && "My size",
    filters.saleOnly && "Sale only",
  ].filter(Boolean);

  function setFilter(name, value) {
    setFilters((current) => ({ ...current, [name]: value }));
  }

  const filterContent = (
    <>
      <label className="checkbox">
        <input type="checkbox" checked={filters.saleOnly} onChange={(e) => setFilter("saleOnly", e.target.checked)} />
        Sale only
      </label>
      <label className="checkbox">
        <input type="checkbox" checked={filters.mySize} onChange={(e) => setFilter("mySize", e.target.checked)} />
        Available in my size
      </label>
      <Filter title="Audience">
        {["All", "Menswear", "Womenswear", "Everything else"].map((item) => (
          <button key={item} className={filters.audience === item ? "active" : ""} onClick={() => setFilter("audience", item)}>
            {item}
          </button>
        ))}
      </Filter>
      <Filter title="Categories">
        {categories.map((item) => (
          <button key={item} className={filters.category === item ? "active" : ""} onClick={() => setFilter("category", item)}>
            {item}
          </button>
        ))}
      </Filter>
      <Filter title="Designers">
        {designers.map((item) => (
          <button key={item} className={filters.designer === item ? "active" : ""} onClick={() => setFilter("designer", item)}>
            {item}
          </button>
        ))}
      </Filter>
    </>
  );

  return (
    <section className="shop page">
      <aside className="rail rail--left">{filterContent}</aside>

      <main>
        <div className="shop__top">
          <p className="label">{sale ? "Sale" : "Shop"}</p>
          <h1>{sale ? "Sale selection" : "New arrivals"}</h1>

          <div className="shop-toolbar">
            <label className="toolbar-search">
              <Search size={15} />
              <input
                value={filters.query}
                onChange={(e) => setFilter("query", e.target.value)}
                placeholder="Search the collection"
              />
            </label>
            <button className="filter-mobile" onClick={() => setFilterDrawerOpen(true)}>
              <ListFilter size={15} /> Filter
            </button>
            <button className={classNames("view-toggle", view === "grid" && "active")} onClick={() => setView("grid")}>
              <LayoutGrid size={15} />
            </button>
            <button className={classNames("view-toggle", view === "compact" && "active")} onClick={() => setView("compact")}>
              <Zap size={15} />
            </button>
          </div>

          <div className="chips">
            {activeChips.map((chip) => <span key={chip}>{chip}</span>)}
            {activeChips.length > 0 && <button onClick={() => setFilters({ ...defaultFilters, saleOnly: sale })}>Clear all</button>}
          </div>

          <p>
            {list.length} product{list.length === 1 ? "" : "s"}. Browse outerwear, tops, denim, shoes, accessories, and sale pieces.
          </p>
        </div>

        {list.length === 0 ? (
          <EmptyState title="No products found" copy="Try removing a filter or searching a broader term." />
        ) : (
          <div className={classNames("product-grid", view === "compact" && "product-grid--compact")}>
            {list.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                openProduct={openProduct}
                openQuickView={openQuickView}
                index={index}
                wishlist={wishlist}
                toggleWishlist={toggleWishlist}
              />
            ))}
          </div>
        )}
      </main>

      <aside className="rail rail--right">
        <Filter title="Sort">
          {[
            ["curated", "Curated"],
            ["rating", "Highest rated"],
            ["low", "Price: Low to high"],
            ["high", "Price: High to low"],
            ["sale", "Best discount"],
          ].map(([value, label]) => (
            <button key={value} className={filters.sort === value ? "active" : ""} onClick={() => setFilter("sort", value)}>
              {label}
            </button>
          ))}
        </Filter>
        <Filter title="Colors">
          {colors.map((item) => (
            <button key={item} className={filters.color === item ? "active" : ""} onClick={() => setFilter("color", item)}>
              {item}
            </button>
          ))}
        </Filter>
        <Filter title="Sizes">
          {sizes.map((item) => (
            <button key={item} className={filters.size === item ? "active" : ""} onClick={() => setFilter("size", item)}>
              {item}
            </button>
          ))}
        </Filter>
      </aside>

      <FilterDrawer open={filterDrawerOpen} close={() => setFilterDrawerOpen(false)}>
        {filterContent}
        <Filter title="Colors">
          {colors.map((item) => (
            <button key={item} className={filters.color === item ? "active" : ""} onClick={() => setFilter("color", item)}>
              {item}
            </button>
          ))}
        </Filter>
        <Filter title="Sizes">
          {sizes.map((item) => (
            <button key={item} className={filters.size === item ? "active" : ""} onClick={() => setFilter("size", item)}>
              {item}
            </button>
          ))}
        </Filter>
      </FilterDrawer>
    </section>
  );
}

function FilterDrawer({ open, close, children }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button className="drawer-scrim" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside className="filter-drawer" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}>
            <div className="drawer__top">
              <strong>Filters</strong>
              <button onClick={close}><X size={20} /></button>
            </div>
            {children}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function Product({ product, go, openProduct, addToBag, wishlist, toggleWishlist, recent }) {
  const [image, setImage] = useState(0);
  const [size, setSize] = useState(product.sizes[0]);
  const [open, setOpen] = useState("details");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setImage(0);
    setSize(product.sizes[0]);
    setQuantity(1);
  }, [product]);

  const related = useMemo(
    () => products.filter((item) => item.id !== product.id && (item.category === product.category || item.color === product.color)).slice(0, 4),
    [product]
  );

  const recentlyViewed = useMemo(
    () => recent.map((id) => products.find((item) => item.id === id)).filter(Boolean).filter((item) => item.id !== product.id).slice(0, 4),
    [recent, product.id]
  );

  return (
    <section className="pdp page">
      <button className="back" onClick={() => go("shop")}>
        <ArrowLeft size={15} />Back to shop
      </button>

      <div className="pdp__layout">
        <div className="pdp__gallery">
          <div className="pdp__thumbs">
            {product.images.map((src, index) => (
              <button key={src} className={image === index ? "active" : ""} onClick={() => setImage(index)}>
                <img src={src} alt="" onError={handleImageError} />
              </button>
            ))}
          </div>
          <div className="pdp__image">
            <AnimatePresence mode="wait">
              <motion.img
                key={product.images[image]}
                src={product.images[image]}
                alt={`${product.designer} ${product.name}`}
                initial={{ opacity: 0, scale: 1.015 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              />
            </AnimatePresence>
            {product.compareAt && <span className="pdp-sale">-{discount(product)}%</span>}
          </div>
        </div>

        <aside className="pdp__info">
          <div className="pdp-kicker">
            <p>{product.designer}</p>
            <span>{product.rating} ★</span>
          </div>
          <h1>{product.name}</h1>
          <div className="price">
            {money(product.price)}
            {product.compareAt && <span>{money(product.compareAt)}</span>}
          </div>
          <p className="description">{product.description}</p>

          <div className="trust-panel">
            <div><ShieldCheck size={16} /><span>Authenticity guaranteed</span></div>
            <div><Truck size={16} /><span>Express delivery estimate: 2–5 days</span></div>
            <div><Check size={16} /><span>{product.returnStatus}</span></div>
          </div>

          <div className="stock-meter">
            <div>
              <span>Stock level</span>
              <strong>{product.stock <= 3 ? "Low stock" : "In stock"}</strong>
            </div>
            <meter min="0" max="20" value={product.stock} />
          </div>

          <div className="sizes">
            <div>
              <span>Select size</span>
              <button>Size guide</button>
            </div>
            <section>
              {product.sizes.map((item) => (
                <button key={item} className={size === item ? "active" : ""} onClick={() => setSize(item)}>
                  {item}
                </button>
              ))}
            </section>
          </div>

          <div className="quantity">
            <span>Quantity</span>
            <div>
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}><Minus size={14} /></button>
              <strong>{quantity}</strong>
              <button onClick={() => setQuantity(quantity + 1)}><Plus size={14} /></button>
            </div>
          </div>

          <button className="button button--solid full" onClick={() => addToBag(product, size, quantity)}>Add to bag</button>
          <button className="button button--dark full" onClick={() => toggleWishlist(product)}>
            {wishlist.includes(product.id) ? "Saved to wishlist" : "Add to wishlist"}
          </button>

          <div className="accordions">
            <Accordion id="details" title="Details" items={product.details} open={open} setOpen={setOpen} />
            <Accordion id="fit" title="Fit and measurements" items={[`Fit: ${product.fit}`, `Material: ${product.material}`, "Compare with pieces you already own"]} open={open} setOpen={setOpen} />
            <Accordion id="shipping" title="Shipping and returns" items={[product.returnStatus, "Duties calculated at checkout", "Items must be unworn with tags attached where eligible"]} open={open} setOpen={setOpen} />
          </div>
        </aside>
      </div>

      <ProductRail title="Complete the look" label="Styled with the same mood" products={related} openProduct={openProduct} wishlist={wishlist} toggleWishlist={toggleWishlist} />
      {recentlyViewed.length > 0 && (
        <ProductRail title="Recently viewed" label="Your browsing history" products={recentlyViewed} openProduct={openProduct} wishlist={wishlist} toggleWishlist={toggleWishlist} />
      )}

      <div className="mobile-buybar">
        <div>
          <strong>{money(product.price)}</strong>
          <span>{size}</span>
        </div>
        <button onClick={() => addToBag(product, size, quantity)}>Add to bag</button>
      </div>
    </section>
  );
}

function ProductRail({ title, label, products: railProducts, openProduct, wishlist, toggleWishlist }) {
  return (
    <section className="complete-look">
      <p className="label">{label}</p>
      <h2>{title}</h2>
      <div className="product-grid product-grid--related">
        {railProducts.map((item, index) => (
          <ProductCard key={item.id} product={item} openProduct={openProduct} index={index} wishlist={wishlist} toggleWishlist={toggleWishlist} />
        ))}
      </div>
    </section>
  );
}

function SearchPage({ openProduct, openQuickView, wishlist, toggleWishlist }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const suggestions = ["black leather", "oversized hoodie", "wide trouser", "sale bag", "minimal sneaker", "denim jacket"];

  useEffect(() => inputRef.current?.focus(), []);

  const results = useMemo(() => {
    if (!query.trim()) return products.slice(0, 8);
    return products.filter((product) =>
      `${product.designer} ${product.name} ${product.category} ${product.color} ${product.fit} ${product.material}`
        .toLowerCase()
        .includes(query.toLowerCase())
    );
  }, [query]);

  return (
    <section className="search-page page">
      <div className="narrow">
        <p className="label">Search</p>
        <h1>Find products</h1>
        <label className="search-box">
          <Search size={22} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try “black leather”, “wide trouser”, or “minimal sneaker”"
          />
        </label>
        <div className="suggestions">
          {suggestions.map((item) => (
            <button key={item} onClick={() => setQuery(item)}>{item}</button>
          ))}
        </div>
        {results.length === 0 ? (
          <EmptyState title="No search results" copy="Try a designer, product type, color, or fit." />
        ) : (
          <div className="product-grid">
            {results.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                openProduct={openProduct}
                openQuickView={openQuickView}
                index={index}
                wishlist={wishlist}
                toggleWishlist={toggleWishlist}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Editorial({ go, openProduct, wishlist, toggleWishlist }) {
  const storyProducts = products.slice(0, 6);

  return (
    <section className="editorial-page">
      <div className="editorial-hero">
        <img src={editorials[2].image} alt="" onError={handleImageError} />
        <div />
        <section>
          <p className="label label--light">Editorial story</p>
          <h1>The quiet storefront</h1>
        </section>
      </div>

      <article className="editorial-copy">
        <aside>Campaign notes<br />Spring drop<br />SSENSE concept</aside>
        <main>
          <p>
            This concept keeps luxury commerce architecture: product density, designer taxonomy, sorting, search, and
            detailed product pages. The tone shifts toward cinematic retail: full-bleed scale, warm neutrals, hard
            editorial type, saved states, and slow motion.
          </p>
          <span>
            Editorial is connected directly to commerce through shoppable products, mood-based entries, trust modules,
            quick view, persistent bag, and stronger discovery.
          </span>
          <button className="button button--dark" onClick={() => go("shop")}>Shop the edit</button>
        </main>
      </article>

      <section className="shop-story">
        <div className="section-title">
          <div>
            <p className="label">Shop the story</p>
            <h2>Pieces from the edit</h2>
          </div>
        </div>
        <div className="product-grid">
          {storyProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} openProduct={openProduct} index={index} wishlist={wishlist} toggleWishlist={toggleWishlist} />
          ))}
        </div>
      </section>
    </section>
  );
}

function Wishlist({ ids, go, openProduct, toggleWishlist, openQuickView }) {
  const saved = ids.map((id) => products.find((item) => item.id === id)).filter(Boolean);

  return (
    <section className="page">
      <div className="narrow">
        <p className="label">Saved product</p>
        <h1 className="page-title">Wishlist</h1>
        {saved.length === 0 ? (
          <EmptyState title="Your wishlist is empty" copy="Save pieces while browsing and they will appear here.">
            <button className="button button--dark" onClick={() => go("shop")}>Start shopping</button>
          </EmptyState>
        ) : (
          <div className="product-grid">
            {saved.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                openProduct={openProduct}
                openQuickView={openQuickView}
                index={index}
                wishlist={ids}
                toggleWishlist={toggleWishlist}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function Bag({ bag, go, updateQuantity, removeFromBag }) {
  const subtotal = bag.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const estimatedDuties = Math.round(subtotal * 0.07);
  const total = subtotal + estimatedDuties;

  return (
    <section className="bag page">
      <div className="narrow">
        <p className="label">Shopping bag</p>
        <h1>Your selection</h1>

        {bag.length === 0 ? (
          <div className="empty">
            <p>Your bag is empty.</p>
            <button className="button button--dark" onClick={() => go("shop")}>Continue shopping</button>
          </div>
        ) : (
          <div className="bag__layout">
            <main>
              {bag.map((item) => (
                <article className="bag-item" key={`${item.product.id}-${item.size}`}>
                  <img src={item.product.images[0]} alt="" onError={handleImageError} />
                  <div>
                    <p>{item.product.designer}</p>
                    <h2>{item.product.name}</h2>
                    <span>Size {item.size} · {item.product.returnStatus}</span>
                    <strong>{money(item.product.price)}</strong>
                    <div className="bag-controls">
                      <button onClick={() => updateQuantity(item.product.id, item.size, item.quantity - 1)}><Minus size={13} /></button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product.id, item.size, item.quantity + 1)}><Plus size={13} /></button>
                    </div>
                    <button onClick={() => removeFromBag(item.product.id, item.size)}>Remove</button>
                  </div>
                </article>
              ))}
            </main>
            <aside>
              <h2>Order summary</h2>
              <div><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
              <div><span>Shipping</span><strong>Calculated at checkout</strong></div>
              <div><span>Estimated duties</span><strong>{money(estimatedDuties)}</strong></div>
              <div className="summary-total"><span>Estimated total</span><strong>{money(total)}</strong></div>
              <button className="button button--solid full" onClick={() => go("checkout")}>Checkout</button>
              <p>Authenticity guaranteed · Secure payment · Return status shown per item</p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}


function Checkout({ bag, go, notify, clearBag }) {
  const [step, setStep] = useState("shipping");
  const subtotal = bag.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const estimatedDuties = Math.round(subtotal * 0.07);
  const total = subtotal + estimatedDuties;

  if (bag.length === 0) {
    return (
      <section className="page">
        <div className="narrow">
          <p className="label">Checkout</p>
          <h1 className="page-title">No items</h1>
          <EmptyState title="Your bag is empty" copy="Add products before starting checkout.">
            <button className="button button--dark" onClick={() => go("shop")}>Continue shopping</button>
          </EmptyState>
        </div>
      </section>
    );
  }

  function placeOrder() {
    notify("Demo order placed");
    clearBag();
    go("home");
  }

  return (
    <section className="checkout page">
      <div className="narrow">
        <p className="label">Secure checkout</p>
        <h1 className="page-title">Checkout</h1>
        <div className="checkout-layout">
          <main>
            <div className="checkout-steps">
              {["shipping", "payment", "review"].map((item) => (
                <button key={item} className={step === item ? "active" : ""} onClick={() => setStep(item)}>{item}</button>
              ))}
            </div>

            {step === "shipping" && (
              <CheckoutPanel title="Shipping details">
                <div className="form-grid">
                  <input placeholder="First name" />
                  <input placeholder="Last name" />
                  <input placeholder="Address" />
                  <input placeholder="Apartment, suite, etc." />
                  <input placeholder="City" />
                  <input placeholder="Postal code" />
                </div>
                <button className="button button--solid" onClick={() => setStep("payment")}>Continue to payment</button>
              </CheckoutPanel>
            )}

            {step === "payment" && (
              <CheckoutPanel title="Payment method">
                <div className="form-grid">
                  <input placeholder="Card number" />
                  <input placeholder="Name on card" />
                  <input placeholder="MM / YY" />
                  <input placeholder="CVC" />
                </div>
                <button className="button button--solid" onClick={() => setStep("review")}>Review order</button>
              </CheckoutPanel>
            )}

            {step === "review" && (
              <CheckoutPanel title="Review order">
                {bag.map((item) => (
                  <div className="review-row" key={`${item.product.id}-${item.size}`}>
                    <span>{item.product.name} · {item.size} × {item.quantity}</span>
                    <strong>{money(item.product.price * item.quantity)}</strong>
                  </div>
                ))}
                <button className="button button--solid" onClick={placeOrder}>Place demo order</button>
              </CheckoutPanel>
            )}
          </main>

          <aside>
            <h2>Summary</h2>
            <div><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
            <div><span>Estimated duties</span><strong>{money(estimatedDuties)}</strong></div>
            <div className="summary-total"><span>Total</span><strong>{money(total)}</strong></div>
          </aside>
        </div>
      </div>
    </section>
  );
}

function CheckoutPanel({ title, children }) {
  return (
    <section className="checkout-panel">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function Account({ recent, wishlist, go, openProduct }) {
  const recentProducts = recent.map((id) => products.find((item) => item.id === id)).filter(Boolean).slice(0, 4);

  return (
    <section className="page account-page">
      <div className="narrow">
        <p className="label">Client account</p>
        <h1 className="page-title">Account</h1>
        <div className="account-grid">
          <article>
            <h2>Saved sizes</h2>
            <p>M / 42 / One size</p>
          </article>
          <article>
            <h2>Wishlist</h2>
            <p>{wishlist.length} saved item{wishlist.length === 1 ? "" : "s"}</p>
          </article>
          <article>
            <h2>Orders</h2>
            <p>No recent orders in this prototype.</p>
          </article>
        </div>

        {recentProducts.length > 0 ? (
          <section className="complete-look">
            <p className="label">Browsing history</p>
            <h2>Recently viewed</h2>
            <div className="product-grid product-grid--related">
              {recentProducts.map((item, index) => (
                <ProductCard key={item.id} product={item} openProduct={openProduct} index={index} />
              ))}
            </div>
          </section>
        ) : (
          <div className="empty"><p>Browse products and recently viewed pieces will appear here.</p><button className="button button--dark" onClick={() => go("shop")}>Start shopping</button></div>
        )}
      </div>
    </section>
  );
}

function NotFound({ go }) {
  return (
    <section className="page">
      <div className="narrow">
        <p className="label">404</p>
        <h1 className="page-title">Page not found</h1>
        <EmptyState title="This page does not exist" copy="Return to the shop or search the collection.">
          <button className="button button--dark" onClick={() => go("shop")}>Go to shop</button>
        </EmptyState>
      </div>
    </section>
  );
}

function ProductCard({ product, openProduct, openQuickView, index = 0, wishlist = [], toggleWishlist = () => {} }) {
  const sale = Boolean(product.compareAt);
  const saved = wishlist.includes(product.id);

  return (
    <motion.article
      className="product-card"
      onClick={() => openProduct(product)}
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.56, delay: Math.min(index * 0.035, 0.18), ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="product-card__media">
        <img src={product.images[0]} alt={`${product.designer} ${product.name}`} loading="lazy" onError={handleImageError} />
        <img src={product.images[1]} alt="" aria-hidden="true" loading="lazy" onError={handleImageError} />
        <span className={sale ? "sale-badge" : ""}>{sale ? `${discount(product)}% off` : product.badge}</span>
        <div className="product-card__actions">
          <button
            aria-label="Add to wishlist"
            className={saved ? "active" : ""}
            onClick={(event) => {
              event.stopPropagation();
              toggleWishlist(product);
            }}
          >
            <Heart size={15} fill={saved ? "currentColor" : "none"} />
          </button>
          {openQuickView && (
            <button
              aria-label="Quick view"
              onClick={(event) => {
                event.stopPropagation();
                openQuickView(product);
              }}
            >
              <Search size={15} />
            </button>
          )}
        </div>
        <div className="hover-panel">
          <span>{product.stock <= 3 ? "Low stock" : "In stock"}</span>
          <span>{product.rating} ★</span>
        </div>
      </div>

      <div className="product-card__body">
        <p>{product.designer}</p>
        <p>{product.name}</p>
        <p>
          {money(product.price)}
          {product.compareAt && <em>{money(product.compareAt)}</em>}
        </p>
        <div className="card-extra">
          <span>{product.fit}</span>
          <span>{product.sizes.slice(0, 5).join(", ")}</span>
        </div>
      </div>
    </motion.article>
  );
}

function QuickView({ product, close, openProduct, addToBag, wishlist, toggleWishlist }) {
  const [size, setSize] = useState("");

  useEffect(() => {
    if (product) setSize(product.sizes[0]);
  }, [product]);

  return (
    <AnimatePresence>
      {product && (
        <>
          <motion.button className="drawer-scrim" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside
            className="quick-view"
            initial={{ opacity: 0, y: 60, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 60, scale: 0.96 }}
            transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            <button className="quick-close" onClick={close}><X size={20} /></button>
            <img src={product.images[0]} alt="" onError={handleImageError} />
            <section>
              <p className="label">{product.designer}</p>
              <h2>{product.name}</h2>
              <div className="price">{money(product.price)} {product.compareAt && <span>{money(product.compareAt)}</span>}</div>
              <p>{product.description}</p>
              <div className="size-row">
                {product.sizes.map((item) => (
                  <button key={item} className={size === item ? "active" : ""} onClick={() => setSize(item)}>
                    {item}
                  </button>
                ))}
              </div>
              <button className="button button--solid full" onClick={() => addToBag(product, size)}>Add to bag</button>
              <button className="button button--dark full" onClick={() => toggleWishlist(product)}>
                {wishlist.includes(product.id) ? "Saved" : "Save"}
              </button>
              <button className="text-link" onClick={() => { close(); openProduct(product); }}>View full product page</button>
            </section>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function CommandPalette({ open, close, go, openProduct }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.toLowerCase();
    const productResults = products
      .filter((item) => `${item.designer} ${item.name} ${item.category} ${item.color}`.toLowerCase().includes(q))
      .slice(0, 5);
    const actions = [
      { label: "Go to shop", action: () => go("shop") },
      { label: "Go to sale", action: () => go("sale") },
      { label: "Open wishlist", action: () => go("wishlist") },
      { label: "Open bag", action: () => go("bag") },
    ].filter((item) => item.label.toLowerCase().includes(q));
    return { productResults, actions };
  }, [query, go]);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.button className="drawer-scrim" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.div className="command-modal" initial={{ opacity: 0, y: -18, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -18, scale: 0.98 }}>
            <label>
              <Search size={18} />
              <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products or actions" />
            </label>
            <div className="command-list">
              {results.actions.map((item) => (
                <button key={item.label} onClick={item.action}>
                  <Command size={15} />
                  {item.label}
                </button>
              ))}
              {results.productResults.map((product) => (
                <button key={product.id} onClick={() => openProduct(product)}>
                  <img src={product.images[0]} alt="" onError={handleImageError} />
                  <span>
                    <strong>{product.name}</strong>
                    <small>{product.designer} · {money(product.price)}</small>
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Filter({ title, children }) {
  return (
    <div className="filter">
      <h3>{title}</h3>
      <div>{children}</div>
    </div>
  );
}

function Accordion({ id, title, items, open, setOpen }) {
  const active = open === id;
  return (
    <div className="accordion">
      <button onClick={() => setOpen(active ? "" : id)}>
        {title}
        {active ? <Minus size={14} /> : <Plus size={14} />}
      </button>
      <AnimatePresence>
        {active && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            {items.map((item) => <li key={item}>— {item}</li>)}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function EmptyState({ title, copy, children }) {
  return (
    <div className="empty">
      <BadgeCheck size={28} />
      <h2>{title}</h2>
      <p>{copy}</p>
      {children}
    </div>
  );
}

function Toast({ message }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div className="toast" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 24 }}>
          <Check size={16} />
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}


function AccountPage({ go }) {
  return (
    <section className="page account-page">
      <div className="narrow">
        <p className="label">Client account</p>
        <h1 className="page-title">Account</h1>
        <div className="account-grid">
          <article>
            <h2>Saved sizes</h2>
            <p>M / 42 / One size</p>
          </article>
          <article>
            <h2>Orders</h2>
            <p>No recent orders in this prototype.</p>
          </article>
          <article>
            <h2>Preferences</h2>
            <p>Theme, wishlist, bag, recently viewed, and cookie choices are saved locally.</p>
          </article>
        </div>
        <div className="empty">
          <p>This account page is a front-end demo. Connect it to authentication later.</p>
          <button className="button button--dark" onClick={() => go("shop")}>Continue shopping</button>
        </div>
      </div>
    </section>
  );
}

function CookieConsent() {
  const [visible, setVisible] = useState(() => localStorage.getItem("ssense-cookie-consent") !== "saved");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [preferences, setPreferences] = useState({
    necessary: true,
    analytics: true,
    personalization: true,
    marketing: false,
  });

  function save(nextPreferences = preferences) {
    localStorage.setItem("ssense-cookie-consent", "saved");
    localStorage.setItem("ssense-cookie-preferences", JSON.stringify(nextPreferences));
    setVisible(false);
    setSettingsOpen(false);
  }

  function acceptAll() {
    save({
      necessary: true,
      analytics: true,
      personalization: true,
      marketing: true,
    });
  }

  function rejectOptional() {
    save({
      necessary: true,
      analytics: false,
      personalization: false,
      marketing: false,
    });
  }

  if (!visible) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.aside
        className="cookie-banner"
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 28 }}
      >
        <div>
          <p className="label">Cookie preferences</p>
          <h2>We use cookies to refine your shopping experience.</h2>
          <p>
            Necessary cookies keep the site working. Optional cookies help with saved preferences, analytics,
            personalization, and campaign measurement.
          </p>
        </div>

        {settingsOpen && (
          <section className="cookie-settings">
            {[
              ["necessary", "Strictly necessary", "Required for cart, checkout, security, and navigation."],
              ["analytics", "Analytics", "Helps understand product discovery and page performance."],
              ["personalization", "Personalization", "Remembers theme, wishlist, size preferences, and recently viewed."],
              ["marketing", "Marketing", "Supports campaign measurement and relevant product recommendations."],
            ].map(([key, title, copy]) => (
              <label key={key}>
                <span>
                  <strong>{title}</strong>
                  <small>{copy}</small>
                </span>
                <input
                  type="checkbox"
                  checked={preferences[key]}
                  disabled={key === "necessary"}
                  onChange={(event) =>
                    setPreferences((current) => ({ ...current, [key]: event.target.checked }))
                  }
                />
              </label>
            ))}
          </section>
        )}

        <div className="cookie-actions">
          <button onClick={() => setSettingsOpen((value) => !value)}>
            {settingsOpen ? "Hide settings" : "Customize"}
          </button>
          <button onClick={rejectOptional}>Reject optional</button>
          <button onClick={() => save()}>Save choices</button>
          <button className="cookie-primary" onClick={acceptAll}>Accept all</button>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}

const infoPanels = {
  authenticity: {
    title: "Authenticity",
    body: [
      "Every item in this prototype is presented with an authenticity-first shopping flow.",
      "For a real production build, this section would explain sourcing, brand relationships, quality checks, and item condition standards.",
    ],
  },
  shipping: {
    title: "Shipping",
    body: [
      "Express delivery estimates are shown on product pages and in the checkout summary.",
      "A real implementation would connect to live carrier rates, delivery zones, customs estimates, and order tracking.",
    ],
  },
  returns: {
    title: "Returns",
    body: [
      "Each product shows its return status before checkout.",
      "A real implementation would include regional return windows, final-sale rules, label generation, and refund status.",
    ],
  },
  privacy: {
    title: "Privacy policy",
    body: [
      "This demo stores cart, wishlist, theme, recently viewed items, and cookie choices locally in your browser.",
      "No real account, payment, or personal data is sent anywhere in this prototype.",
    ],
  },
  terms: {
    title: "Terms",
    body: [
      "This is a front-end commerce prototype made for design and interaction testing.",
      "Checkout, account, and product inventory behavior are demo flows unless connected to a real backend.",
    ],
  },
  contact: {
    title: "Contact",
    body: [
      "Live assistance would usually connect to chat, email, order support, and product specialists.",
      "For now this panel acts as a clickable placeholder so the footer feels like a complete website.",
    ],
  },
  careers: {
    title: "Careers",
    body: [
      "A careers page could include retail, engineering, editorial, buying, styling, and operations roles.",
      "This placeholder is wired so it can later become a full route or external link.",
    ],
  },
  newsletter: {
    title: "Newsletter",
    body: [
      "Newsletter signup would collect an email and preferences for designers, categories, sale alerts, and editorial updates.",
      "This prototype keeps it as an interactive panel instead of sending data.",
    ],
  },
};

function InfoPanel({ panel, close }) {
  const content = panel ? infoPanels[panel] : null;
  const ref = useRef(null);

  if (!content) return null;

  return (
    <AnimatePresence>
      <motion.button
        className="drawer-scrim"
        onClick={close}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />
      <motion.aside
        ref={ref}
        className="info-panel"
        initial={{ opacity: 0, x: 42 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 42 }}
        role="dialog"
        aria-modal="true"
        aria-label={content.title}
      >
        <button className="quick-close" onClick={close} aria-label="Close panel">
          <X size={20} />
        </button>
        <p className="label">Information</p>
        <h2>{content.title}</h2>
        {content.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </motion.aside>
    </AnimatePresence>
  );
}

function Footer({ go, openPanel = () => {} }) {
  const navigate = (to) => {
    if (go) go(to);
  };

  return (
    <footer className="footer footer--expanded">
      <section>
        <button onClick={() => navigate("/")}>SSENSE</button>
        <p>
          A modern fashion commerce prototype with editorial shopping, quick view, wishlist, cart,
          checkout, account pages, and saved preferences.
        </p>
        <button className="footer-newsletter" onClick={() => openPanel("newsletter")}>
          Join newsletter <ArrowRight size={14} />
        </button>
      </section>

      <nav>
        <h3>Shop</h3>
        <button onClick={() => navigate("/shop")}>New arrivals</button>
        <button onClick={() => navigate("/shop?audience=Menswear")}>Menswear</button>
        <button onClick={() => navigate("/shop?audience=Womenswear")}>Womenswear</button>
        <button onClick={() => navigate("/sale")}>Sale</button>
        <button onClick={() => navigate("/wishlist")}>Wishlist</button>
      </nav>

      <nav>
        <h3>Client services</h3>
        <button onClick={() => openPanel("authenticity")}>Authenticity</button>
        <button onClick={() => openPanel("shipping")}>Shipping</button>
        <button onClick={() => openPanel("returns")}>Returns</button>
        <button onClick={() => navigate("/account")}>Account</button>
        <button onClick={() => openPanel("contact")}>Contact</button>
      </nav>

      <nav>
        <h3>Company</h3>
        <button onClick={() => navigate("/editorial/the-quiet-storefront")}>Editorial</button>
        <button onClick={() => openPanel("careers")}>Careers</button>
        <button onClick={() => openPanel("privacy")}>Privacy</button>
        <button onClick={() => openPanel("terms")}>Terms</button>
        <button onClick={() => {
          localStorage.removeItem("ssense-cookie-consent");
          window.location.reload();
        }}>Cookie settings</button>
      </nav>

      <div className="footer-bottom">
        <span>© 2026 SSENSE concept</span>
        <span>Secure checkout</span>
        <span>Express delivery</span>
        <span>Authenticity guaranteed</span>
      </div>
    </footer>
  );
}
