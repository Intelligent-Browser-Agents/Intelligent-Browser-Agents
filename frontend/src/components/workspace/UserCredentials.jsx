import { useState } from "react";

export default function UserCredentials({ 
  fullName, setFullName,
  address, setAddress,
  phoneNumber, setPhoneNumber,
  email, setEmail,
  serviceCredentials,
  serviceForm,
  serviceView,
  onOpenService,
  onCreateService,
  onServiceFormChange,
  onSaveService,
  onDeleteService,
  onBackToServices,
  paymentMethods,
  paymentView,
  paymentForm,
  onCreatePayment,
  onOpenPayment,
  onPaymentFormChange,
  onSavePayment,
  onDeletePayment,
  onBackToPayments,
  experienceEntries,
  experienceView,
  experienceForm,
  onCreateExperience,
  onOpenExperience,
  onExperienceFormChange,
  onSaveExperience,
  onDeleteExperience,
  onBackToExperience,
}) {
  const [activeCredentialsTab, setActiveCredentialsTab] = useState("services");
  const isDetailView = serviceView.mode === "edit" || serviceView.mode === "create";
  const isCreateMode = serviceView.mode === "create";
  const isPaymentDetailView = paymentView.mode === "edit" || paymentView.mode === "create";
  const isPaymentCreateMode = paymentView.mode === "create";
  const isExperienceDetailView = experienceView.mode === "edit" || experienceView.mode === "create";
  const isExperienceCreateMode = experienceView.mode === "create";
  const showingServices = activeCredentialsTab === "services";
  const showingPayments = activeCredentialsTab === "payments";
  const safeServiceCredentials = Array.isArray(serviceCredentials) ? serviceCredentials : [];
  const safePaymentMethods = Array.isArray(paymentMethods) ? paymentMethods : [];
  const safeExperienceEntries = Array.isArray(experienceEntries) ? experienceEntries : [];

  return (
    <div className="user-creds-container">
      <div className="general-creds-container">
        <h3>General User Data</h3>
        <div className="creds-field">
          <label htmlFor="fullName">Name</label>
        <input
            id="fullName"
            type="text"
            placeholder="John Doe"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          />
        </div>

        <div className="creds-field">
          <label htmlFor="address">Address</label>
        <input 
            id="address"
            type="text"
            placeholder="123 Main St, Orlando, FL 32816"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          />
        </div>

        <div className="creds-field">
          <label htmlFor="phoneNumber">Phone Number</label>
        <input 
            id="phoneNumber"
            type="tel"
            placeholder="(407) 555-0123"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
          />
        </div>

        <div className="creds-field">
          <label htmlFor="email">Email</label>
        <input 
            id="email"
            type="email"
            placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          />
        </div>

      </div>

      <div className="services-container">
        <div className="credentials-tabs">
          <button type="button" className={`credentials-tab ${showingServices ? "active" : ""}`} onClick={() => setActiveCredentialsTab("services")}>Services</button>
          <button type="button" className={`credentials-tab ${showingPayments ? "active" : ""}`} onClick={() => setActiveCredentialsTab("payments")}>Payment Info</button>
          <button type="button" className={`credentials-tab ${activeCredentialsTab === "experience" ? "active" : ""}`} onClick={() => setActiveCredentialsTab("experience")}>Experience</button>
        </div>
        <div className="credentials-tab-body">
          {showingServices ? (
            !isDetailView ? (
              <div className="services-grid cards-scroll">
                {safeServiceCredentials.length === 0 ? (
                  <p className="services-empty-state">No credentials saved yet.</p>
                ) : (
                  safeServiceCredentials.map((service) => (
                    <button type="button" key={service.id} className="service-card" onClick={() => onOpenService(service.id)}>
                      <span className="service-card-name">{service.serviceName || "Unnamed Service"}</span>
                      <span className="service-card-username">@{service.username || "no-username"}</span>
                    </button>
                  ))
                )}
              </div>
            ) : (
              <div className="cards-scroll">
                <div className="service-detail-header">
                  <h3>{isCreateMode ? "Create Service Credential" : "Edit Service Credential"}</h3>
                  <button type="button" className="setting-btn back-services-btn" onClick={onBackToServices}>Back</button>
                </div>
                <div className="creds-field"><label htmlFor="serviceName">Service Name</label><input id="serviceName" type="text" value={serviceForm.serviceName} onChange={(e) => onServiceFormChange("serviceName", e.target.value)} placeholder="Google, Facebook, Github..." /></div>
                <div className="creds-field"><label htmlFor="serviceEmail">Email</label><input id="serviceEmail" type="email" value={serviceForm.email} onChange={(e) => onServiceFormChange("email", e.target.value)} placeholder="name@example.com" /></div>
                <div className="creds-field"><label htmlFor="serviceUsername">Username</label><input id="serviceUsername" type="text" value={serviceForm.username} onChange={(e) => onServiceFormChange("username", e.target.value)} placeholder="username" /></div>
                <div className="creds-field"><label htmlFor="servicePassword">Password</label><input id="servicePassword" type="password" value={serviceForm.password} onChange={(e) => onServiceFormChange("password", e.target.value)} placeholder="password" /></div>
                <div className="creds-field"><label htmlFor="serviceNotes">Notes</label><input id="serviceNotes" type="text" value={serviceForm.notes} onChange={(e) => onServiceFormChange("notes", e.target.value)} placeholder="Security question hints, recovery notes..." /></div>
                <div className="service-detail-actions">
                  <button className="setting-btn" onClick={onSaveService}>{isCreateMode ? "Create Credential" : "Save Changes"}</button>
                  {!isCreateMode && (<button className="setting-btn delete-service-btn" onClick={onDeleteService}>Delete</button>)}
                </div>
              </div>
            )
          ) : showingPayments ? (
            !isPaymentDetailView ? (
            <div className="services-grid cards-scroll">
                {safePaymentMethods.length === 0 ? (
                  <p className="services-empty-state">No payment methods saved yet.</p>
                ) : (
                  safePaymentMethods.map((payment) => (
                    <button type="button" key={payment.id} className="service-card" onClick={() => onOpenPayment(payment.id)}>
                      <span className="service-card-name">{payment.cardNickname || "Card"}</span>
                      <span className="service-card-username">{payment.cardholderName || "No cardholder name"}</span>
                    <span className="service-card-username">{payment.maskedCardNumber || "No number"}</span>
                  </button>
                ))
              )}
            </div>
          ) : (
            <div className="cards-scroll">
              <div className="service-detail-header">
                <h3>{isPaymentCreateMode ? "Add Payment Method" : "Edit Payment Method"}</h3>
                <button type="button" className="setting-btn back-services-btn" onClick={onBackToPayments}>Back</button>
              </div>
              <div className="creds-field"><label htmlFor="cardNickname">Card Name</label><input id="cardNickname" type="text" placeholder="Personal Visa" value={paymentForm.cardNickname} onChange={(e) => onPaymentFormChange("cardNickname", e.target.value)} /></div>
              <div className="creds-field"><label htmlFor="cardholderName">Cardholder Name</label><input id="cardholderName" type="text" placeholder="John Doe" value={paymentForm.cardholderName} onChange={(e) => onPaymentFormChange("cardholderName", e.target.value)} /></div>
              <div className="creds-field"><label htmlFor="cardNumber">Card Number</label><input id="cardNumber" type="text" inputMode="numeric" placeholder="4111111111111111" value={paymentForm.cardNumber} onChange={(e) => onPaymentFormChange("cardNumber", e.target.value)} /></div>
              <div className="creds-field"><label htmlFor="expiryMonth">Expiry Month</label><input id="expiryMonth" type="text" inputMode="numeric" placeholder="MM" value={paymentForm.expiryMonth} onChange={(e) => onPaymentFormChange("expiryMonth", e.target.value)} /></div>
              <div className="creds-field"><label htmlFor="expiryYear">Expiry Year</label><input id="expiryYear" type="text" inputMode="numeric" placeholder="YYYY" value={paymentForm.expiryYear} onChange={(e) => onPaymentFormChange("expiryYear", e.target.value)} /></div>
              <div className="creds-field"><label htmlFor="cvv">CVV</label><input id="cvv" type="password" inputMode="numeric" placeholder="123" value={paymentForm.cvv} onChange={(e) => onPaymentFormChange("cvv", e.target.value)} /></div>
              <div className="creds-field"><label htmlFor="billingZip">Billing ZIP</label><input id="billingZip" type="text" placeholder="32816" value={paymentForm.billingZip} onChange={(e) => onPaymentFormChange("billingZip", e.target.value)} /></div>
              <div className="service-detail-actions">
                <button className="setting-btn" onClick={onSavePayment}>{isPaymentCreateMode ? "Add Card" : "Save Card"}</button>
                {!isPaymentCreateMode && (<button className="setting-btn delete-service-btn" onClick={onDeletePayment}>Delete</button>)}
                </div>
              </div>
            )
          ) : !isExperienceDetailView ? (
            <div className="services-grid cards-scroll">
              {safeExperienceEntries.length === 0 ? (
                <p className="services-empty-state">No experience entries saved yet.</p>
              ) : (
                safeExperienceEntries.map((entry) => (
                  <button type="button" key={entry.id} className="service-card" onClick={() => onOpenExperience(entry.id)}>
                    <span className="service-card-name">{entry.title || "Untitled Experience"}</span>
                    <span className="service-card-username">{entry.organization || "No organization"}</span>
                    <span className="service-card-username">{entry.entryType === "education" ? "Education" : "Work"}</span>
                  </button>
                ))
              )}
            </div>
          ) : (
            <div className="cards-scroll">
              <div className="service-detail-header">
                <h3>{isExperienceCreateMode ? "Add Experience Entry" : "Edit Experience Entry"}</h3>
                <button type="button" className="setting-btn back-services-btn" onClick={onBackToExperience}>Back</button>
              </div>
              <div className="creds-field"><label htmlFor="experienceType">Entry Type</label><select id="experienceType" value={experienceForm.entryType} onChange={(e) => onExperienceFormChange("entryType", e.target.value)}><option value="work">Work</option><option value="education">Education</option></select></div>
              <div className="creds-field"><label htmlFor="experienceTitle">{experienceForm.entryType === "education" ? "Degree / Program" : "Job Title"}</label><input id="experienceTitle" type="text" placeholder={experienceForm.entryType === "education" ? "B.S. Computer Science" : "Software Engineer"} value={experienceForm.title} onChange={(e) => onExperienceFormChange("title", e.target.value)} /></div>
              <div className="creds-field"><label htmlFor="experienceOrg">{experienceForm.entryType === "education" ? "School / Institution" : "Company"}</label><input id="experienceOrg" type="text" placeholder={experienceForm.entryType === "education" ? "University of Central Florida" : "Google"} value={experienceForm.organization} onChange={(e) => onExperienceFormChange("organization", e.target.value)} /></div>
              <div className="creds-field"><label htmlFor="experienceLocation">Location</label><input id="experienceLocation" type="text" placeholder="Orlando, FL" value={experienceForm.location} onChange={(e) => onExperienceFormChange("location", e.target.value)} /></div>
              <div className="creds-field"><label htmlFor="experienceStartDate">Start Date</label><input id="experienceStartDate" type="month" value={experienceForm.startDate} onChange={(e) => onExperienceFormChange("startDate", e.target.value)} /></div>
              <div className="creds-field"><label htmlFor="experienceEndDate">End Date</label><input id="experienceEndDate" type="month" value={experienceForm.endDate} disabled={experienceForm.isCurrent} onChange={(e) => onExperienceFormChange("endDate", e.target.value)} /></div>
              <div className="creds-field creds-checkbox-row"><label htmlFor="experienceCurrent">Current</label><input id="experienceCurrent" type="checkbox" checked={experienceForm.isCurrent} onChange={(e) => onExperienceFormChange("isCurrent", e.target.checked)} /></div>
              <div className="creds-field"><label htmlFor="experienceDescription">Description</label><textarea id="experienceDescription" className="creds-textarea" placeholder="Responsibilities, achievements, or relevant coursework..." value={experienceForm.description} onChange={(e) => onExperienceFormChange("description", e.target.value)} /></div>
              <div className="service-detail-actions">
                <button className="setting-btn" onClick={onSaveExperience}>{isExperienceCreateMode ? "Add Experience" : "Save Experience"}</button>
                {!isExperienceCreateMode && (<button className="setting-btn delete-service-btn" onClick={onDeleteExperience}>Delete</button>)}
              </div>
            </div>
          )}
        </div>
        {showingServices && !isDetailView && (
          <button className="setting-btn credentials-add-btn" onClick={onCreateService}>Add New Credentials</button>
        )}
        {showingPayments && !isPaymentDetailView && (
          <button className="setting-btn credentials-add-btn" onClick={onCreatePayment}>Add Payment Method</button>
        )}
        {activeCredentialsTab === "experience" && !isExperienceDetailView && (
          <button className="setting-btn credentials-add-btn" onClick={onCreateExperience}>Add Experience Entry</button>
        )}
      </div>
    </div>
  );
}
