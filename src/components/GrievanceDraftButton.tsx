import React, { useState } from "react";
import { AlertCircle, FileText, Download, X, Info } from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { useLanguage } from "../context/LanguageContext";

interface GrievanceDraftButtonProps {
  selectedDiscom: string;
  selectedState: string;
  approvalDays: string;
}

export default function GrievanceDraftButton({
  selectedDiscom,
  selectedState,
  approvalDays
}: GrievanceDraftButtonProps) {
  const { t } = useLanguage();
  const [hasWaited, setHasWaited] = useState<boolean | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states for grievance letter
  const [applicantName, setApplicantName] = useState("");
  const [consumerNo, setConsumerNo] = useState("");
  const [siteAddress, setSiteAddress] = useState("");
  const [applicationDate, setApplicationDate] = useState("");

  // Extract upper bound of approval days (e.g., "15-30" -> 30)
  const maxDaysMatch = approvalDays.match(/\d+/g);
  const maxDays = maxDaysMatch && maxDaysMatch.length > 0 ? maxDaysMatch[maxDaysMatch.length - 1] : "30";

  const handleDownloadPDF = (e: React.FormEvent) => {
    e.preventDefault();

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    const pageWidth = 210;
    const margin = 20;
    let currentY = 20;

    // Header Band
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(margin, currentY, pageWidth - margin * 2, 22, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("FORMAL GRIEVANCE NOTICE — NET-METERING DELAY", margin + 6, currentY + 10);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(253, 230, 138); // amber-200
    doc.text("PURSUANT TO ELECTRICITY (RIGHTS OF CONSUMERS) RULES 2020", margin + 6, currentY + 16);

    currentY += 30;

    // Addresses
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(15, 23, 42);
    doc.text("TO:", margin, currentY);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.text(`The Superintending Engineer / Nodal Officer (Rooftop Solar),`, margin, currentY + 5);
    doc.text(`${selectedDiscom}, ${selectedState}`, margin, currentY + 10);
    doc.text(`Copy To: State Electricity Regulatory Commission (${selectedState} SERC)`, margin, currentY + 15);

    currentY += 25;

    // Subject
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(`SUBJECT: Expedited Commissioning of Solar Net-Meter — Consumer Application No. ${consumerNo || "[PENDING]"}`, margin, currentY);
    
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, currentY + 2, pageWidth - margin, currentY + 2);
    currentY += 8;

    // Application Metadata Table
    const metadata = [
      ["Applicant Name:", applicantName || "[Applicant Name]"],
      ["Consumer Account / Ref No:", consumerNo || "[Consumer Account No]"],
      ["Installation Address:", siteAddress || "[Rooftop Installation Site]"],
      ["Date of Solar Application Submitted:", applicationDate || "[Application Date]"],
      ["DISCOM Prescribed SLA Timeline:", `${approvalDays} Days`]
    ];

    autoTable(doc, {
      startY: currentY,
      margin: { left: margin, right: margin },
      theme: "plain",
      head: [],
      body: metadata,
      styles: { fontSize: 8.5, cellPadding: 2, font: "helvetica" },
      columnStyles: {
        0: { fontStyle: "bold", cellWidth: 60, textColor: [100, 116, 139] },
        1: { fontStyle: "bold", textColor: [15, 23, 42] }
      },
      didDrawPage: (data) => {
        currentY = data.cursor?.y || currentY;
      }
    });

    currentY += 8;

    // Formal Grievance Body Text
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);

    const bodyParagraph1 = `Respected Sir/Madam,`;
    const bodyParagraph2 = `I am writing to formally log a grievance regarding the prolonged delay in net-meter testing, synchronization, and final commissioning for my residential rooftop solar PV system installed at the address specified above.`;
    const bodyParagraph3 = `As per the Electricity (Rights of Consumers) Rules 2020 enacted by the Ministry of Power, electricity distribution licensees are mandated to complete feasibility inspection, bi-directional net-meter installation, and grid synchronization within prescribed statutory time limits (typically not exceeding 15 to 30 days from complete application submission).`;
    const bodyParagraph4 = `My application submitted on ${applicationDate || "the recorded date"} has exceeded the DISCOM's benchmark timeline of ${approvalDays} days without technical justification or formal communication regarding grid congestion.`;
    const bodyParagraph5 = `I request your immediate intervention to schedule the site inspection, execute the Net Metering Agreement, and energize the system so I may benefit from clean solar generation under the PM Surya Ghar scheme without further financial loss.`;

    const splitP2 = doc.splitTextToSize(bodyParagraph2, pageWidth - margin * 2);
    const splitP3 = doc.splitTextToSize(bodyParagraph3, pageWidth - margin * 2);
    const splitP4 = doc.splitTextToSize(bodyParagraph4, pageWidth - margin * 2);
    const splitP5 = doc.splitTextToSize(bodyParagraph5, pageWidth - margin * 2);

    doc.text(bodyParagraph1, margin, currentY); currentY += 6;
    doc.text(splitP2, margin, currentY); currentY += splitP2.length * 4.5 + 3;
    doc.text(splitP3, margin, currentY); currentY += splitP3.length * 4.5 + 3;
    doc.text(splitP4, margin, currentY); currentY += splitP4.length * 4.5 + 3;
    doc.text(splitP5, margin, currentY); currentY += splitP5.length * 4.5 + 6;

    // Signature Block
    doc.setFont("helvetica", "bold");
    doc.text("Yours sincerely,", margin, currentY); currentY += 12;
    doc.text(applicantName || "[Applicant Signature]", margin, currentY); currentY += 5;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`Date: ${new Date().toLocaleDateString("en-IN")}`, margin, currentY);

    currentY += 12;

    // Disclaimer Stamp Box
    doc.setDrawColor(245, 158, 11);
    doc.setFillColor(254, 243, 199);
    doc.rect(margin, currentY, pageWidth - margin * 2, 16, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(180, 83, 9);
    doc.text("NOTE: THIS IS A DRAFTED COMPLAINT LETTER GENERATED BY SOLARGHOST PROTOCOL.", margin + 4, currentY + 6);
    doc.setFont("helvetica", "normal");
    doc.text("You must submit this document yourself via your DISCOM's online consumer portal or physical division office.", margin + 4, currentY + 11);

    doc.save(`NetMetering_Grievance_Draft_${consumerNo || "Complaint"}.pdf`);
    setIsModalOpen(false);
  };

  return (
    <div id="grievance_draft_section" className="bg-emerald-900/20 border border-emerald-600/50 rounded-2xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-2">
        <AlertCircle className="h-5 w-5 text-amber-400" />
        <h3 className="font-display font-bold text-white text-sm">
          {t("grievance_title")}
        </h3>
      </div>

      <p className="font-sans text-xs text-emerald-300/70 mb-3 leading-relaxed">
        {t("grievance_question", { days: maxDays })}
      </p>

      {/* Yes / No Interactive Buttons */}
      {hasWaited === null && (
        <div className="flex gap-3 mb-2">
          <button
            id="btn_grievance_yes"
            type="button"
            onClick={() => {
              setHasWaited(true);
              setIsModalOpen(true);
            }}
            className="px-4 py-2 bg-amber-950/80 hover:bg-amber-900 text-amber-200 border border-amber-800/60 font-display font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            {t("yes_waiting", { days: maxDays })}
          </button>
          <button
            id="btn_grievance_no"
            type="button"
            onClick={() => setHasWaited(false)}
            className="px-4 py-2 bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-600/40 font-display font-bold text-xs rounded-xl transition-all cursor-pointer"
          >
            {t("no_on_track")}
          </button>
        </div>
      )}

      {hasWaited === false && (
        <div className="bg-emerald-950/60 border border-emerald-600/40 p-3 rounded-xl text-xs text-emerald-300 font-sans flex items-center justify-between">
          <span>{t("good_to_hear", { discom: selectedDiscom, days: approvalDays })}</span>
          <button
            type="button"
            onClick={() => setHasWaited(null)}
            className="text-[10px] text-emerald-400 underline font-mono cursor-pointer ml-2"
          >
            {t("reset")}
          </button>
        </div>
      )}

      {hasWaited === true && (
        <div className="space-y-2">
          <button
            id="btn_open_grievance_modal"
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-amber-950 font-display font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <FileText className="h-4 w-4" />
            <span>{t("draft_complaint_btn")}</span>
          </button>

          <p className="font-sans text-[10.5px] text-emerald-300/65 leading-relaxed flex items-start gap-1.5 pt-1">
            <Info className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>{t("grievance_disclaimer")}</span>
          </p>
        </div>
      )}

      {/* Modal Drawer */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[3000] bg-emerald-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-emerald-900 border border-emerald-600 rounded-3xl p-6 shadow-2xl max-w-lg w-full relative text-emerald-100 animate-fade-in">
            <button
              id="btn_close_grievance_modal"
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 text-emerald-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <FileText className="h-5 w-5 text-amber-400" />
              <h3 className="font-display font-bold text-base text-white">
                {t("grievance_modal_title")}
              </h3>
            </div>

            <form onSubmit={handleDownloadPDF} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-mono font-bold text-emerald-400 uppercase mb-1">
                  {t("applicant_name")}
                </label>
                <input
                  id="grievance_input_name"
                  type="text"
                  required
                  placeholder={t("placeholder_applicant_name")}
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  className="w-full px-3 py-2 bg-emerald-950 border border-emerald-600 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-emerald-400 uppercase mb-1">
                  {t("consumer_no")}
                </label>
                <input
                  id="grievance_input_account"
                  type="text"
                  required
                  placeholder={t("placeholder_consumer_no")}
                  value={consumerNo}
                  onChange={(e) => setConsumerNo(e.target.value)}
                  className="w-full px-3 py-2 bg-emerald-950 border border-emerald-600 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-emerald-400 uppercase mb-1">
                  {t("installation_address")}
                </label>
                <input
                  id="grievance_input_address"
                  type="text"
                  required
                  placeholder={t("placeholder_installation_address")}
                  value={siteAddress}
                  onChange={(e) => setSiteAddress(e.target.value)}
                  className="w-full px-3 py-2 bg-emerald-950 border border-emerald-600 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-emerald-400 uppercase mb-1">
                  {t("application_date")}
                </label>
                <input
                  id="grievance_input_date"
                  type="date"
                  required
                  value={applicationDate}
                  onChange={(e) => setApplicationDate(e.target.value)}
                  className="w-full px-3 py-2 bg-emerald-950 border border-emerald-600 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>

              <div className="bg-emerald-950/60 p-3 rounded-xl border border-emerald-600/40 text-[11px] text-emerald-300 font-sans">
                {t("notice_addressed_to", { discom: selectedDiscom, state: selectedState })}
              </div>

              <button
                id="btn_generate_grievance_pdf"
                type="submit"
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-amber-950 font-display font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all mt-2"
              >
                <Download className="h-4 w-4" />
                <span>{t("download_grievance_pdf")}</span>
              </button>
            </form>

            <p className="font-sans text-[10px] text-amber-300/70 mt-3 text-center border-t border-emerald-600/40 pt-2">
              🛡️ {t("grievance_disclaimer")}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
