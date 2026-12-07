'use client';
export default function ErrorPage({ reset }: { reset:()=>void }) {
  return <main className="wrap block"><h1>We couldn’t load the catalog.</h1><p>Please try again shortly. No booking or contact details have been saved.</p><button type="button" className="btn btn-dark" onClick={reset}>Try again</button></main>;
}
