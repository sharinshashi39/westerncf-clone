import LegalPage from "@/components/legal/LegalPage";
import { Yellow } from "@/components/legal/LegalPage";

export const metadata = {
  title: "Refund Policy | Western Consulting Firm",
  description: "Refund Policy for study abroad consultancy and training services from Western Consulting Firm. Learn when fees may be refunded and how to request a refund.",
};

const content = (
  <>
    <p>
      <strong>Effective Date: <Yellow>[DATE]</Yellow></strong>
    </p>
    <p>
      Western Consulting Firm (&quot;we&quot;, &quot;us&quot;) provides study abroad consultancy and training services. This Refund Policy explains when fees paid to us may be refunded. Please read it before making a payment.
    </p>

    <h2>1. Scope</h2>
    <p>
      This policy covers fees paid to Western Consulting Firm for consultancy, application support, visa file processing and courses, whether paid at our office or through westerncf.com.
    </p>

    <h2>2. Free Counselling</h2>
    <p>Initial counselling is free, so no refund applies.</p>

    <h2>3. Service Charges</h2>
    <ul>
      <li>Before any work has started: <Yellow>[PERCENTAGE]</Yellow> refund.</li>
      <li>After document review or application work has started: <Yellow>[PERCENTAGE]</Yellow> refund.</li>
      <li>After an application or visa file has been submitted: <Yellow>[REFUNDABLE OR NOT]</Yellow>.</li>
    </ul>

    <h2>4. Third-Party Payments</h2>
    <p>
      Tuition deposits, university application fees, embassy and visa fees, English test fees, courier, translation, insurance and bank charges are paid to other organisations. Any refund of these follows that organisation&rsquo;s own policy. We can help you request it but cannot guarantee the result or timing.
    </p>

    <h2>5. Visa or Admission Refusal</h2>
    <p>
      Universities and embassies make the final decision. We cannot guarantee admission or a visa. If refused, the refund of our service charge is: <Yellow>[TERMS]</Yellow>.
    </p>

    <h2>6. Course Fees</h2>
    <ul>
      <li>Cancelled by you <Yellow>[NUMBER]</Yellow> days or more before the start date: <Yellow>[PERCENTAGE]</Yellow> refund.</li>
      <li>Cancelled later, or after classes begin: <Yellow>[TERMS]</Yellow>.</li>
      <li>Cancelled by us: full refund of the course fee, or transfer to another batch if you choose.</li>
    </ul>

    <h2>7. When No Refund Is Given</h2>
    <ul>
      <li>False, forged or incomplete documents or information were provided.</li>
      <li>You missed required deadlines, interviews or appointments.</li>
      <li>You withdrew after the service was fully delivered.</li>
    </ul>

    <h2>8. How to Request a Refund</h2>
    <p>
      Email info@westerncf.com with your name, phone number, payment receipt and reason, within <Yellow>[NUMBER]</Yellow> days of payment or refusal.
    </p>

    <h2>9. Processing</h2>
    <p>
      We reply within <Yellow>[NUMBER]</Yellow> working days. Approved refunds are paid within <Yellow>[NUMBER]</Yellow> working days by <Yellow>[PAYMENT METHOD]</Yellow>.
    </p>

    <h2>10. Changes to This Policy</h2>
    <p>We may update this policy. Changes will be posted on this page with a new effective date.</p>

    <h2>11. Contact Us</h2>
    <p>
      <strong>Email:</strong> info@westerncf.com<br />
      <strong>Phone:</strong> 01324737773<br />
      <strong>Address:</strong> M-A, Boshoti Legacy, H#29, Road 6, Dhanmondi, Dhaka 1205
    </p>
  </>
);

export default function RefundPolicyPage() {
  return <LegalPage title="Refund Policy" content={content} />;
}
