import LegalPage, { Yellow } from "@/components/legal/LegalPage";

export const metadata = {
  title: "Return Policy | Western Consulting Firm",
  description: "Return Policy for documents and materials from Western Consulting Firm. Learn how documents and materials are returned between you and the firm.",
};

const content = (
  <>
    <p>
      <strong>Effective Date: <Yellow>[DATE]</Yellow></strong>
    </p>
    <p>
      This Return Policy explains how documents and materials are returned between you and Western Consulting Firm. For money paid, see our Refund Policy <a href="/refund-policy">(link to /refund-policy)</a>.
    </p>

    <h2>1. Your Original Documents</h2>
    <p>Passports, certificates, transcripts and other originals given to us remain your property.</p>

    <h2>2. Requesting Your Documents</h2>
    <p>
      You may ask for your originals at any time. We will return them within <Yellow>[NUMBER]</Yellow> working days. Taking them back may delay or stop your application.
    </p>

    <h2>3. Collection</h2>
    <p>
      Collect them in person from our office with photo ID, or authorise another person in writing. Courier return is possible at your cost.
    </p>

    <h2>4. Documents Held by Others</h2>
    <p>Documents already sent to a university, embassy or other organisation are returned according to their rules.</p>

    <h2>5. Unclaimed Documents</h2>
    <p>
      Documents not collected within <Yellow>[PERIOD]</Yellow> after your service ends will be handled as follows: <Yellow>[PROCEDURE]</Yellow>.
    </p>

    <h2>6. Books and Course Materials</h2>
    <p>
      Unused and undamaged printed materials may be returned within <Yellow>[NUMBER]</Yellow> days with the receipt. Damaged or wrongly supplied items will be replaced.
    </p>

    <h2>7. Non-Returnable Items</h2>
    <p>Digital materials already accessed or downloaded, and used or marked books, cannot be returned.</p>

    <h2>8. Contact Us</h2>
    <p>
      <strong>Email:</strong> info@westerncf.com<br />
      <strong>Phone:</strong> 01324737773<br />
      <strong>Address:</strong> M-A, Boshoti Legacy, H#29, Road 6, Dhanmondi, Dhaka 1205
    </p>
  </>
);

export default function ReturnPolicyPage() {
  return <LegalPage title="Return Policy" content={content} />;
}
