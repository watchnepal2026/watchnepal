
const movies = [
  {
    title: "The Final Match",
    category: "SPORTS DRAMA",
    image:
      "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=900",
  },
  {
    title: "Action Zone",
    category: "ACTION",
    image:
      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=900",
  },
  {
    title: "The Adventure",
    category: "ADVENTURE",
    image:
      "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900",
  },
  {
    title: "Beyond Limits",
    category: "DOCUMENTARY",
    image:
      "https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-blue-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <a href="#" className="text-2xl font-black tracking-tight text-blue-700">
            Watch<span className="text-slate-900">Nepal</span>
            <span className="text-blue-600">.</span>
          </a>

          <div className="hidden items-center gap-8 text-sm font-medium md:flex">
            <a href="#" className="text-blue-700">Home</a>
            <a href="#live" className="hover:text-blue-700">Live Cricket</a>
            <a href="#movies" className="hover:text-blue-700">Movies</a>
            <a href="#plans" className="hover:text-blue-700">Plans</a>
          </div>

          <a
            href="#plans"
            className="rounded-full bg-blue-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-800"
          >
            Join Now
          </a>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-blue-800 to-blue-600">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 md:grid-cols-2 md:py-28">
          <div className="relative z-10">
            <span className="rounded-full border border-blue-300/40 bg-white/10 px-4 py-2 text-xs font-bold tracking-widest text-blue-100">
              NEPAL'S ENTERTAINMENT DESTINATION
            </span>

            <h1 className="mt-7 text-5xl font-black leading-tight text-white md:text-7xl">
              Your World.
              <br />
              Your <span className="text-blue-200">Entertainment.</span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-blue-100">
              Live cricket, movies and entertainment — everything you love,
              all in one place.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#live"
                className="rounded-full bg-white px-7 py-3.5 font-bold text-blue-800 hover:bg-blue-50"
              >
                Explore Live Cricket →
              </a>
              <a
                href="#movies"
                className="rounded-full border border-white/50 px-7 py-3.5 font-bold text-white hover:bg-white/10"
              >
                Explore Movies
              </a>
            </div>
          </div>

          <div className="relative">
            <div
              className="h-80 rounded-3xl border border-white/20 bg-cover bg-center shadow-2xl md:h-96"
              style={{
                backgroundImage:
                  "linear-gradient(0deg,rgba(5,20,55,.6),transparent),url(https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1200)",
              }}
            />
            <div className="absolute bottom-5 left-5 rounded-xl bg-white/95 px-5 py-3 shadow-lg">
              <p className="text-xs font-bold tracking-wider text-blue-700">
                WATCHNEPAL ORIGINAL
              </p>
              <p className="mt-1 font-black text-slate-900">
                Entertainment Starts Here
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Live Cricket */}
      <section id="live" className="mx-auto max-w-7xl px-6 py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
              Don't miss the action
            </p>
            <h2 className="mt-2 text-3xl font-black md:text-4xl">
              Live Cricket
            </h2>
            <p className="mt-2 text-slate-500">
              Your cricket destination, all in one place.
            </p>
          </div>
          <span className="rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-red-600">
            ● LIVE & UPCOMING
          </span>
        </div>

        <div className="mt-9 grid gap-6 md:grid-cols-2">
          <div className="overflow-hidden rounded-3xl bg-blue-950 text-white shadow-xl">
            <div
              className="h-48 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url(https://images.unsplash.com/photo-1531415074968-036ba1b575da?w=1000)",
              }}
            />
            <div className="p-6">
              <span className="text-xs font-bold tracking-widest text-blue-300">
                CRICKET LIVE
              </span>
              <h3 className="mt-2 text-2xl font-black">Watch Live Matches</h3>
              <p className="mt-2 text-sm text-blue-200">
                Authorized live broadcasts will appear here.
              </p>
              <a
                href="#plans"
                className="mt-5 inline-block rounded-full bg-white px-6 py-3 text-sm font-bold text-blue-900"
              >
                View Packages →
              </a>
            </div>
          </div>

          <div className="rounded-3xl border border-blue-100 bg-blue-50 p-8">
            <span className="text-4xl">🏏</span>
            <h3 className="mt-5 text-2xl font-black">Cricket Schedule</h3>
            <p className="mt-3 leading-7 text-slate-600">
              Upcoming matches, fixtures and streaming announcements will
              be available here.
            </p>
            <p className="mt-6 text-sm font-semibold text-blue-700">
              Match updates coming soon.
            </p>
          </div>
        </div>
      </section>

      {/* Movies */}
      <section id="movies" className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            Discover something new
          </p>
          <h2 className="mt-2 text-3xl font-black md:text-4xl">
            Movies & Entertainment
          </h2>
          <p className="mt-2 text-slate-500">
            Explore your next favourite video.
          </p>

          <div className="mt-9 grid grid-cols-2 gap-5 md:grid-cols-4">
            {movies.map((movie) => (
              <article key={movie.title} className="group">
                <div className="overflow-hidden rounded-2xl bg-blue-100 shadow-sm">
                  <div
                    className="aspect-[3/4] bg-cover bg-center transition duration-500 group-hover:scale-105"
                    style={{ backgroundImage: `url(${movie.image})` }}
                  />
                </div>
                <p className="mt-4 text-xs font-bold tracking-widest text-blue-600">
                  {movie.category}
                </p>
                <h3 className="mt-1 text-lg font-bold">{movie.title}</h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Subscription */}
      <section id="plans" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
            Simple and affordable
          </p>
          <h2 className="mt-2 text-3xl font-black md:text-4xl">
            Choose Your Plan
          </h2>
          <p className="mt-3 text-slate-500">
            Affordable entertainment for everyone.
          </p>
        </div>

        <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-3">
          {[
           
            { name: "Monthly", price: "50", period: "30 days" },
          ].map((plan) => (
            <div
              key={plan.name}
              className="rounded-3xl border border-blue-100 p-7 text-center shadow-sm"
            >
              <h3 className="text-xl font-black">{plan.name}</h3>
              <p className="mt-5 text-4xl font-black text-blue-700">
                Rs. {plan.price}
              </p>
              <p className="mt-2 text-sm text-slate-500">{plan.period}</p>
              <a
                href="#"
                className="mt-7 block rounded-full bg-blue-700 px-5 py-3 font-bold text-white hover:bg-blue-800"
              >
                Select Plan
              </a>
            </div>
          ))}
        </div>
        <p className="mt-5 text-center text-xs text-slate-400">
          Sample prices for the initial design. Payment integration will be
          added later.
        </p>
      </section>

      {/* Footer */}
      <footer className="bg-blue-950 px-6 py-10 text-center text-white">
        <h2 className="text-2xl font-black">
          Watch<span className="text-blue-300">Nepal.</span>
        </h2>
        <p className="mt-3 text-sm text-blue-200">
          Your world. Your entertainment.
        </p>
        <p className="mt-6 text-xs text-blue-300">
          © 2026 WatchNepal. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
