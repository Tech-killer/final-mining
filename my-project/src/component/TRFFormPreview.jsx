import React, { useEffect, useState } from 'react';
import { X, Printer } from 'lucide-react';

const TRFFormPreview = ({ formData, samples, onClose, isEmbedded = false, autoPrint = false }) => {
    useEffect(() => {
        if (autoPrint) {
            setTimeout(() => window.print(), 500);
        }
    }, [autoPrint]);

    const handlePrint = () => {
        window.print();
    };

    return (
        <div className={`fixed inset-0 z-50 flex items-center justify-center p-2 print:p-0 print:inset-auto modal-print-wrapper ${isEmbedded ? "w-full h-full overflow-hidden bg-gray-50 border border-slate-200 rounded-lg relative" : "bg-black bg-opacity-50"}`}>

            <div
                className={`bg-white rounded-lg w-full print-only-content ${isEmbedded ? '' : 'max-h-[95vh] overflow-y-auto'}`}
                style={isEmbedded ? { transform: 'scale(0.55)', transformOrigin: 'top left', width: '182%', height: '182%', border: 'none' } : { maxWidth: '1200px' }}
            >
                {/* Header */}
                {!isEmbedded && (
                    <div className="sticky top-0 bg-white border-b border-slate-300 p-4 flex items-center justify-between print:hidden z-10">
                        <h2 className="text-2xl font-bold text-slate-900">TRF Form - Single Page</h2>
                        <div className="flex gap-4 items-center">
                            <button
                                onClick={handlePrint}
                                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                <Printer size={18} />
                                Print
                            </button>

                            <button
                                onClick={onClose}
                                className="text-slate-500 hover:text-slate-700 p-2"
                            >
                                <X size={24} />
                            </button>
                        </div>
                    </div>
                )}

                {/* Form Content - Single Page A4 Compact */}
                <div className="p-0 bg-white w-full" style={{ minHeight: '1200px' }}>
                    {/* HEADER SECTION */}
                    <div className="border-2 border-black">
                        <table className="w-full border-collapse">
                            <tbody>
                                <tr>
                                    <td className="border border-black p-2 w-[15%]" style={{ minHeight: '80px' }}>
                                        <div className="flex justify-center items-center h-full">
                                            <img src="/Maxels-Logo.png" alt="Maxels Logo" className="max-h-16 object-contain" />
                                        </div>
                                    </td>
                                    <td className="border border-black p-2 w-[50%]">
                                        <div className="text-center font-bold" style={{ fontSize: '13px' }}>
                                            <div className="uppercase">MAXELS RESEARCH & ANALYTICAL CENTER</div>
                                            <div className="text-xs">NAGPUR</div>
                                            <div className="text-[9px] uppercase">A UNIT OF MAXELS TERVENTURES PRIVATE LIMITED</div>
                                        </div>
                                    </td>
                                    <td className="border border-black p-1 w-[35%] align-top text-[8px] font-medium" style={{ fontSize: '8px' }}>
                                        <div className="space-y-0.5">
                                            <div className="flex justify-between"><span>Document No:</span><span>MTPL/QF/7.1.01</span></div>
                                            <div className="flex justify-between"><span>Issue No:</span><span>1</span></div>
                                            <div className="flex justify-between"><span>Issue Date:</span><span>08.07.2024</span></div>
                                            <div className="flex justify-between"><span>Amend No:</span><span>0</span></div>
                                            <div className="flex justify-between"><span>Amend Date:</span><span>0</span></div>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* QUICK INFO TABLE */}
                    <div className="border-2 border-black border-t-0">
                        <table className="w-full border-collapse text-[9px]">
                            <tbody>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold w-[12%]">TRF No:</td>
                                    <td className="border border-black p-0.5 pl-1 w-[18%]">{formData.trf_no || ''}</td>
                                    <td className="border border-black p-0.5 pl-1 font-bold w-[12%]">Date:</td>
                                    <td className="border border-black p-0.5 pl-1 w-[18%]">{formData.trf_date || ''}</td>
                                    <td className="border border-black p-0.5 pl-1 font-bold w-[20%]">Sample Particular:</td>
                                    <td className="border border-black p-0.5 pl-1 w-[20%]">{formData.sample_particulars || ''}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* CUSTOMER SECTION */}
                    <div className="border-2 border-black border-t-0">
                        <table className="w-full border-collapse text-[9px]">
                            <tbody>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold w-[15%]">Customer Name:</td>
                                    <td colSpan="3" className="border border-black p-0.5 pl-1 font-semibold uppercase">{formData.customer_name || ''}</td>
                                </tr>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold align-top">Customer Address:</td>
                                    <td className="border border-black p-0.5 pl-1" colSpan="1">{formData.customer_address || ''}</td>
                                    <td className="border border-black p-0.5 pl-1 font-bold w-[12%]">Contact No:</td>
                                    <td className="border border-black p-0.5 pl-1 w-[18%]">{formData.customer_contact_no || ''}</td>
                                </tr>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold">Landmark:</td>
                                    <td className="border border-black p-0.5 pl-1 text-[8px]">{formData.landmark || ''}</td>
                                    <td className="border border-black p-0.5 pl-1 font-bold">Area:</td>
                                    <td className="border border-black p-0.5 pl-1 text-[8px]">{formData.area || ''}</td>
                                </tr>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold">City:</td>
                                    <td className="border border-black p-0.5 pl-1 text-[8px]">{formData.city || ''}</td>
                                    <td className="border border-black p-0.5 pl-1 font-bold">State:</td>
                                    <td className="border border-black p-0.5 pl-1 text-[8px]">{formData.state || ''}</td>
                                </tr>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold">Pin Code:</td>
                                    <td className="border border-black p-0.5 pl-1">{formData.pincode || ''}</td>
                                    <td className="border border-black p-0.5 pl-1 font-bold">Customer Email:</td>
                                    <td className="border border-black p-0.5 pl-1 text-[8px]">{formData.customer_email_id || ''}</td>
                                </tr>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold">Any additional numbers:</td>
                                    <td colSpan="3" className="border border-black p-0.5 pl-1">{formData.customer_alternate_no || ''}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* REQUIREMENTS */}
                    <div className="border-2 border-black border-t-0">
                        <table className="w-full border-collapse text-[9px]">
                            <tbody>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold">Test for Statement Conformity</td>
                                    <td className="border border-black p-0.5 pl-1 w-[3%] text-center">{formData.conformity === 'YES' ? '✓' : ''}</td>
                                    <td className="border border-black p-0.5 pl-1 font-bold">Request for opinion and Interpretation</td>
                                    <td className="border border-black p-0.5 pl-1 w-[3%] text-center">{formData.interpretation === 'YES' ? '✓' : ''}</td>
                                </tr>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold">Remark (If Any):</td>
                                    <td colSpan="3" className="border border-black p-0.5 pl-1">{formData.remarks || ''}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* SAMPLE INFO */}
                    <div className="border-2 border-black border-t-0">
                        <table className="w-full border-collapse text-[9px]">
                            <tbody>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold w-[25%]">Sample Accepted/Rejected</td>
                                    <td className="border border-black p-0.5 pl-1 text-[8px]">Received 5 | Accepted 4 | Rejected 1</td>
                                    <td className="border border-black p-0.5 pl-1 font-bold w-[20%]">Date of TRF (Sample received on)</td>
                                    <td className="border border-black p-0.5 pl-1 text-[8px]">{formData.sample_receiving_date || ''}</td>
                                </tr>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold">Probable Date of Reporting</td>
                                    <td className="border border-black p-0.5 pl-1 text-[8px]">{formData.probable_reporting_date || ''}</td>
                                    <td className="border border-black p-0.5 pl-1 font-bold">Remarks if any</td>
                                    <td className="border border-black p-0.5 pl-1 text-[8px]">{formData.remarks || ''}</td>
                                </tr>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold">Sample Code Numbers</td>
                                    <td colSpan="3" className="border border-black p-0.5 pl-1 text-[8px]">MTPL/75-26/Jun - 65 to MTPL/75-26/Jan - 69</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* SAMPLES TABLE */}
                    <div className="border-2 border-black border-t-0">
                        <div className="p-0.5 pl-1 font-bold text-[9px] border-b border-black bg-slate-50">
                            <div className="flex justify-between">
                                <span>Material name:</span>
                                <span>Number of Samples:</span>
                            </div>
                        </div>
                        <table className="w-full border-collapse text-[8px]">
                            <thead>
                                <tr className="bg-slate-100">
                                    <th className="border border-black p-0.5 text-center w-[3%]">Sr</th>
                                    <th className="border border-black p-0.5 text-left w-[11%]">Sample Details</th>
                                    <th className="border border-black p-0.5 text-left w-[9%]">Place of Inspection</th>
                                    <th className="border border-black p-0.5 text-left w-[7%]">Date of Sampling</th>
                                    <th className="border border-black p-0.5 text-center w-[6%]">Qty of Sample</th>
                                    <th className="border border-black p-0.5 text-left w-[7%]">Particle Size</th>
                                    <th className="border border-black p-0.5 text-left w-[8%]">Sample Condition</th>
                                    <th className="border border-black p-0.5 text-left w-[8%]">Sample Identification</th>
                                    <th className="border border-black p-0.5 text-center w-[6%]">Sample to be returned</th>
                                    <th className="border border-black p-0.5 text-left w-[10%]">Testing Particulars</th>
                                    <th className="border border-black p-0.5 text-left w-[9%]">Test Method</th>
                                    <th className="border border-black p-0.5 text-left w-[6%]">Test Field</th>
                                    <th className="border border-black p-0.5 text-left w-[4%]">Hidden Code</th>
                                </tr>
                            </thead>
                            <tbody>
                                {samples.map((sample, idx) => (
                                    <tr key={idx} style={{ height: '20px' }}>
                                        <td className="border border-black p-0 text-center font-bold">{idx + 1}</td>
                                        <td className="border border-black p-0.5 break-words">{sample.sample_details || ''}</td>
                                        <td className="border border-black p-0.5 text-[7px]">{sample.inspection_place || ''}</td>
                                        <td className="border border-black p-0.5 text-[7px]">{sample.date_of_sampling || ''}</td>
                                        <td className="border border-black p-0.5 text-center text-[7px]">{sample.quantity_of_sample} {sample.quantity_unit}</td>
                                        <td className="border border-black p-0.5 text-[7px]">{sample.particle_size || ''}</td>
                                        <td className="border border-black p-0.5 text-[7px]">{sample.sample_condition || ''}</td>
                                        <td className="border border-black p-0.5 text-[7px]">{sample.sample_identification || ''}</td>
                                        <td className="border border-black p-0.5 text-center text-[7px]">{sample.sample_to_be_returned || ''}</td>
                                        <td className="border border-black p-0.5 text-[7px]">{sample.testing_particulars || ''}</td>
                                        <td className="border border-black p-0.5 text-[7px]">{sample.test_method || ''}</td>
                                        <td className="border border-black p-0.5 text-[7px]">{sample.test_parameter || ''}</td>
                                        <td className="border border-black p-0.5 text-[7px]">-</td>
                                    </tr>
                                ))}
                                {/* Empty rows for additional samples */}
                                {[...Array(5 - samples.length)].map((_, idx) => (
                                    <tr key={`empty-${idx}`} style={{ height: '20px' }}>
                                        <td className="border border-black p-0 text-center">{samples.length + idx + 1}</td>
                                        <td className="border border-black p-0.5"></td>
                                        <td className="border border-black p-0.5"></td>
                                        <td className="border border-black p-0.5"></td>
                                        <td className="border border-black p-0.5"></td>
                                        <td className="border border-black p-0.5"></td>
                                        <td className="border border-black p-0.5"></td>
                                        <td className="border border-black p-0.5"></td>
                                        <td className="border border-black p-0.5"></td>
                                        <td className="border border-black p-0.5"></td>
                                        <td className="border border-black p-0.5"></td>
                                        <td className="border border-black p-0.5"></td>
                                        <td className="border border-black p-0.5"></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* FOOTER SECTION */}
                    <div className="border-2 border-black border-t-0">
                        <table className="w-full border-collapse text-[8px]">
                            <tbody>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold w-[25%] bg-slate-50">Sample Accepted/Rejected</td>
                                    <td className="border border-black p-0.5 pl-1">Received 5 | Accepted 4 | Rejected 1</td>
                                    <td className="border border-black p-0.5 pl-1 font-bold w-[20%] bg-slate-50">Probable Reporting Date</td>
                                    <td className="border border-black p-0.5 pl-1">{formData.probable_reporting_date || ''}</td>
                                </tr>
                                <tr>
                                    <td className="border border-black p-0.5 pl-1 font-bold bg-slate-50">Sample Received By:</td>
                                    <td className="border border-black p-0.5 pl-1 h-8"></td>
                                    <td className="border border-black p-0.5 pl-1 font-bold bg-slate-50">Sample Code Numbers</td>
                                    <td className="border border-black p-0.5 pl-1">To be filled by Lab</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* SIGNATURE SECTION */}
                    <div className="border-2 border-black border-t-0">
                        <table className="w-full border-collapse">
                            <tbody>
                                <tr style={{ height: '60px' }}>
                                    <td className="border-r-2 border-black w-1/2 align-bottom text-center pb-1">
                                        <div className="font-bold text-[8px]">Customer / Authorized Signature</div>
                                    </td>
                                    <td className="w-1/2 align-bottom text-center pb-1">
                                        <div className="font-bold text-[8px]">Received By (Lab)</div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Print Styles */}
            <style>{`
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 3mm !important;
                    }
                    body {
                        visibility: hidden;
                        margin: 0;
                        padding: 0;
                        -webkit-print-color-adjust: exact;
                    }
                    .modal-print-wrapper {
                        position: absolute !important;
                        top: 0 !important;
                        left: 0 !important;
                        width: 100% !important;
                        height: auto !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        visibility: visible !important;
                        z-index: 99999 !important;
                        background: white !important;
                    }
                    .print-only-content {
                        visibility: visible !important;
                        width: 100% !important;
                        max-width: 100% !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        box-sizing: border-box !important;
                    }
                    
                    .modal-print-wrapper *, .print-only-content * {
                        visibility: visible !important;
                        print-color-adjust: exact !important;
                        -webkit-print-color-adjust: exact !important;
                    }
                    .font-bold, td, th {
                        color: #000 !important;
                    }
                    .print\\:hidden { display: none !important; }
                    
                    thead { display: table-header-group !important; } 
                    tfoot { display: table-footer-group !important; }
                    
                    table { 
                        page-break-inside: avoid !important; 
                        width: 100% !important; 
                        border-collapse: collapse !important; 
                    }
                    
                    tr { 
                        page-break-inside: auto !important;
                        page-break-after: auto;
                    }
                    
                    td, th { 
                        border: 1px solid black !important; 
                        padding: 2px !important;
                    }
                    
                    .break-inside-avoid {
                        page-break-inside: avoid !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default TRFFormPreview;
