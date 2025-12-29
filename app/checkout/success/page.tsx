import Link from 'next/link';
import Footer from 'components/layout/footer';

export default function CheckoutSuccessPage() {
  return (
    <>
      <div className="mx-auto max-w-2xl px-4 py-16">
        <div className="rounded-lg border border-green-200 bg-green-50 p-8 text-center">
          <h1 className="mb-4 text-3xl font-bold text-green-800">
            Quote Request Submitted
          </h1>
          <p className="mb-6 text-lg text-green-700">
            Thank you for your interest! We've received your quote request and will review it shortly.
          </p>
          <p className="mb-8 text-gray-600">
            Our team will contact you within 12-24 hours with pricing and availability information.
          </p>
          <Link
            href="/"
            className="inline-block rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
      <Footer />
    </>
  );
}
