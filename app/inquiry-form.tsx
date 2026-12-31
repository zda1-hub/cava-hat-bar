import {useState} from 'react';
import {contactEmail,emailInquiry} from './contact';
// Native POST: the delivery service handles CAPTCHA and its confirmation page.
// The recipient must activate FormSubmit before delivery can be verified.
export default function InquiryForm({subject,message,designs,meetingOption=false}:{subject:string;message:string;designs?:unknown;meetingOption?:boolean}){
 const [meetRequested, setMeetRequested] = useState(false);
 const emailMessage = meetingOption && meetRequested ? `${message}\n\nI’d like to discuss this event over Google Meet. Please send your available times.` : message;
 return <form className="cava-inquiry-form" action={`https://formsubmit.co/${contactEmail}`} method="POST">
  <h3>Send your inquiry to Cava</h3>
  <label>Your name<input name="name" autoComplete="name" required maxLength={100}/></label>
  <label>Your email<input name="email" type="email" autoComplete="email" required maxLength={254}/></label>
  <label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" maxLength={40}/></label>
  {meetingOption&&<label><input type="checkbox" name="google_meet_requested" value="Yes" checked={meetRequested} onChange={event => setMeetRequested(event.currentTarget.checked)}/> Request a Google Meet call. Cava will follow up to arrange a time.</label>}
  <input type="hidden" name="_subject" value={subject}/><input type="hidden" name="_template" value="table"/>
  <input type="hidden" name="request" value={message}/>
  {designs!==undefined&&<input type="hidden" name="saved_designs" value={JSON.stringify(designs)}/>}
  <label className="cava-honeypot" aria-hidden="true">Leave empty<input name="_honey" tabIndex={-1} autoComplete="off"/></label>
  <p>Your contact information and selections are sent through FormSubmit to {contactEmail}. Cava confirms availability and the final quote. This does not place a paid order or reserve a date.</p>
  <button className="cava-solid" type="submit">Send inquiry to Cava →</button>
  <p>If submission is unavailable, <a href={emailInquiry(subject,emailMessage)}>open the same request in your email app</a>.</p>
 </form>;
}
