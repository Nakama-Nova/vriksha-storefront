import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/LegalPage";
import { getSite } from "@/lib/settings";

export const metadata: Metadata = { title: "Privacy policy" };

export default async function PrivacyPage() {
  const { shop: SHOP, policy: POLICY } = await getSite();
  return (
    <LegalPage
      slot="privacy"
      title="Privacy policy"
      intro={`${SHOP.name} (“we”, “us”) takes only the details we need to make and deliver your order, and uses them for nothing else. This page says what we collect, why, who else sees it, how long we keep it, and what you can ask us to do. It follows India’s Digital Personal Data Protection Act, 2023.`}
    >
      <h2>What we collect, and when</h2>
      <ul>
        <li>
          <strong>When you place an order:</strong> your name, phone number, email (optional), delivery address, town and pincode, any note you add, and how you chose to pay. If you give an email address, we use it only to email you about this order.
        </li>
        <li>
          <strong>When you send a custom-order enquiry:</strong> your name and phone number, and what you describe: the piece, wood, size, budget, any details you write and any photos you attach. Photos are seen only by our own staff.
        </li>
        <li>
          <strong>When you subscribe to our newsletter:</strong> your email address, the time you asked, and the time you confirmed. We email you a link first, and you are on the list only once you tap it.
        </li>
        <li>
          <strong>When you track an order:</strong> the order number and the phone number you used. We use them only to find your order.
        </li>
        <li>
          <strong>When you sign in to an account:</strong> your email address, and the name and phone number you give. If you choose Continue with Google, Google tells us your email address and name; we never see your Google password. Your account shows the orders placed with that email. You can delete it at any time on the My account page; the order records themselves are kept.
        </li>
        <li>
          <strong>When you message us on WhatsApp or by phone or email:</strong> whatever you send us, including photos or sketches.
        </li>
        <li>
          <strong>Automatically:</strong> like any website, our servers record the technical details of a visit (your IP address, the time and the pages asked for). We use this to keep the site working and safe.
        </li>
      </ul>
      <p>
        We do <strong>not</strong> collect card or bank details. You pay by UPI to our UPI ID, in cash on delivery where we offer it, or online through Razorpay where your order offers it. With UPI the payment happens in your own app and bank. With Razorpay you enter your details in Razorpay&apos;s own window, under their privacy policy; we receive the amount and a payment reference. An account is optional and has no password: we email you a code. We do not use advertising or tracking tools (see the <Link href="/cookies">cookie policy</Link>).
      </p>

      <h2>Why we use it</h2>
      <ul>
        <li>To confirm your order, price and delivery date, to make your piece and to deliver it.</li>
        <li>To email you about an order you placed on this website, if you gave an email address: when we receive it, when it is confirmed and when we receive a payment. These emails are about your order only; they are not marketing, and you do not need to subscribe to our newsletter to get them.</li>
        <li>To reply to your enquiry or message and to look after you after delivery (for example a defect).</li>
        <li>To show a comment you chose to send about your order on our website, with the name and town you gave, after we have read and approved it. We use your order number and phone number only to check you are a customer. Ask us and we remove your comment.</li>
        <li>To send you our newsletter (new pieces and Journal posts), if you subscribed. Every email has an unsubscribe link, and we stop as soon as you use it.</li>
        <li>To keep our accounts and records as the law requires.</li>
        <li>To keep the website secure and to stop misuse, such as repeated automated orders.</li>
        <li>To count visits so we can see which pieces and pages people look at and where they stop. Each page opened, and a few actions (such as adding to the cart), add one to a daily total on our own server. We store no cookie, address, device or other identifier with it, so we cannot tell visitors apart or follow anyone, and no outside analytics service is used. If your browser sends &ldquo;Do Not Track&rdquo; or Global Privacy Control, we count nothing from you.</li>
      </ul>
      <p>To suggest pieces you may like, your browser keeps a short list of the ones you looked at and sends it to us when it asks for suggestions. We do not store it. If you are signed in, suggestions also use what you have ordered.</p>
      <p>We do not sell your details, and we do not use them for marketing unless you ask us to keep you informed.</p>

      <h2>Who else handles it</h2>
      <p>We use a few providers to run the shop. They handle your details only to provide their service to us:</p>
      <ul>
        <li>
          <strong>Our website host</strong> (Vercel), which serves this website and keeps the technical logs mentioned above.
        </li>
        <li>
          <strong>Our cloud provider</strong> (Amazon Web Services), which runs our order system and stores orders, enquiries and accounts on servers in Sydney, Australia.
        </li>
        <li>
          <strong>Our email providers</strong>: Brevo sends the emails about your order and our newsletter, and holds the email addresses of people who subscribed. Zoho sends sign-in codes and carries the mail you write to us.
        </li>
        <li>
          <strong>Our backup storage</strong> (Google Drive), which may hold a copy of our records, encrypted before it leaves our server.
        </li>
        <li>
          <strong>WhatsApp</strong>, if you choose to message us there, under WhatsApp&rsquo;s own privacy policy.
        </li>
        <li>
          <strong>Our delivery team</strong> sees your name, phone number and address so that a delivery can reach you.
        </li>
      </ul>
      <p>We share your details with anyone else only if the law or a court requires it.</p>

      <h2>How long we keep it</h2>
      <p>
        We keep order records for as long as we need them for your piece (for example a repair or a defect claim) and for our accounts and legal duties. Enquiries that do not become orders are kept only as long as they are useful for the conversation. When we no longer need a detail, we delete it or make it anonymous.
      </p>

      <h2>Keeping it safe</h2>
      <p>
        The website and our order system use encrypted connections (HTTPS). Only our own staff can open orders, and each person has their own sign-in. No system is perfectly secure, but if something happened to your details that could harm you, we would tell you and the authorities as the law requires.
      </p>

      <h2>Your choices and rights</h2>
      <p>You can ask us to:</p>
      <ul>
        <li>tell you what details of yours we hold and what we do with them;</li>
        <li>correct anything that is wrong or out of date;</li>
        <li>delete your details, unless we must keep them (for example for our accounts);</li>
        <li>stop contacting you, if you asked us to keep you informed.</li>
      </ul>
      <p>
        Write to <a href={`mailto:${SHOP.email}`}>{SHOP.email}</a> from the email address, or say the phone number, you used with us. We reply within {POLICY.privacyReplyDays} days. You can also name someone to act for you. If you are not happy with our answer, you can complain to the Data Protection Board of India.
      </p>

      <h2>Children</h2>
      <p>This shop is for adults. If you are under 18, please ask a parent or guardian to place an order or send an enquiry for you.</p>

      <h2>If the business changes hands</h2>
      <p>If {SHOP.name} is ever sold or merged with another business, your details may pass to the new owner so that your orders can be looked after. They would have to treat them as this policy says.</p>

      <h2>Changes to this page</h2>
      <p>If we change how we use your details, we will update this page and its date. For a change that matters to you, we will also tell you where we can.</p>
    </LegalPage>
  );
}
