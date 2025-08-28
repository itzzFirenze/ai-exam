import React, { useEffect, useState, useRef } from 'react';
import ReactDOM from 'react-dom';
import { X, XCircle, CheckCircle, BookOpen, Users, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react';

// A Portal component to render the modal and dropdown at the root level
const Portal = ({ children }) => {
    return ReactDOM.createPortal(children, document.body);
};

const RevaluationReviewModal = ({
    showReviewModal,
    currentRevaluation,
    newScore,
    setNewScore,
    teacherComments,
    setTeacherComments,
    reviewStatus,
    setReviewStatus,
    message,
    loadingReview,
    onSubmit,
    onClose,
    getStatusColor,
    getStatusIcon
}) => {

    const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);

    // Refs for dropdown, its button, and the scrollable content area
    const statusButtonRef = useRef(null);
    const statusDropdownRef = useRef(null);
    const modalContentRef = useRef(null);

    // State to hold the dropdown's calculated position
    const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0, width: 0 });

    useEffect(() => {
        if (showReviewModal) {
            const scrollY = window.scrollY;
            document.body.style.position = 'fixed';
            document.body.style.top = `-${scrollY}px`;
            document.body.style.left = '0';
            document.body.style.right = '0';
            document.body.style.overflow = 'hidden';
            document.body.style.width = '100%';

            return () => {
                document.body.style.position = '';
                document.body.style.top = '';
                document.body.style.left = '';
                document.body.style.right = '';
                document.body.style.overflow = '';
                document.body.style.width = '';
                window.scrollTo(0, scrollY);
            };
        }
    }, [showReviewModal]);

    // Effect to handle clicking outside the dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (isStatusDropdownOpen &&
                statusDropdownRef.current && !statusDropdownRef.current.contains(event.target) &&
                statusButtonRef.current && !statusButtonRef.current.contains(event.target)) {
                setIsStatusDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isStatusDropdownOpen]);
    
    // Effect to handle closing the dropdown on modal scroll
    useEffect(() => {
        const modalContent = modalContentRef.current;
        const handleScroll = () => {
            if (isStatusDropdownOpen) {
                setIsStatusDropdownOpen(false);
            }
        };

        if (modalContent) {
            modalContent.addEventListener('scroll', handleScroll);
        }
        return () => {
            if (modalContent) {
                modalContent.removeEventListener('scroll', handleScroll);
            }
        };
    }, [isStatusDropdownOpen]);

    // Handler to toggle the dropdown and calculate its position
    const handleStatusDropdownToggle = () => {
        if (!isStatusDropdownOpen && statusButtonRef.current) {
            const rect = statusButtonRef.current.getBoundingClientRect();
            setDropdownPosition({
                top: rect.bottom + 8,
                left: rect.left,
                width: rect.width
            });
        }
        setIsStatusDropdownOpen(!isStatusDropdownOpen);
    };

    const handleNewScoreIncrement = () => {
        const currentValue = parseInt(newScore) || 0;
        if (currentValue < 1) {
            setNewScore((currentValue + 1).toString());
        }
    };

    const handleNewScoreDecrement = () => {
        const currentValue = parseInt(newScore) || 0;
        if (currentValue > 0) {
            setNewScore((currentValue - 1).toString());
        }
    };

    const handleNewScoreInputChange = (e) => {
        const value = e.target.value;
        if (value === '' || (value === '0' || value === '1')) {
            setNewScore(value);
        }
    };

    if (!showReviewModal) return null;

    const isProcessed = currentRevaluation.status === 'completed' || currentRevaluation.status === 'rejected';

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit();
    };

    return (
        <Portal>
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                <div className="backdrop-blur-2xl bg-white/10 border border-white/20 rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                    <div className="sticky top-0 z-10 backdrop-blur-2xl bg-black/35 border-b border-white/20 px-6 py-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-bold text-white">Review Revaluation Request</h2>
                            <button
                                onClick={onClose}
                                className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-3 hover:bg-white/15 transition-all duration-300 cursor-pointer"
                            >
                                <X className="w-6 h-6 text-white" />
                            </button>
                        </div>
                    </div>

                    <div ref={modalContentRef} className="flex-1 overflow-y-auto p-8">
                        {loadingReview && (
                            <div className="backdrop-blur-2xl bg-blue-500/10 border border-blue-400/30 rounded-2xl p-6 mb-6">
                                <div className="flex items-center space-x-3">
                                    <div className="animate-spin w-6 h-6 border-2 border-blue-400 border-t-transparent rounded-full"></div>
                                    <p className="text-blue-300">Submitting review...</p>
                                </div>
                            </div>
                        )}

                        {message && (
                            <div className={`backdrop-blur-2xl ${message.type === 'error' ? 'bg-red-500/10 border-red-400/30' : 'bg-green-500/10 border-green-400/30'} border rounded-2xl p-6 mb-6`}>
                                <div className="flex items-center space-x-3">
                                    {message.type === 'error' ?
                                        <XCircle className="w-6 h-6 text-red-400" /> :
                                        <CheckCircle className="w-6 h-6 text-green-400" />
                                    }
                                    <p className={`${message.type === 'error' ? 'text-red-300' : 'text-green-300'}`}>
                                        {message.text}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Request Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
                                <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
                                    <BookOpen className="w-5 h-5 text-blue-400" />
                                    <span>Exam Details</span>
                                </h3>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-white/60 text-sm">Exam Title</p>
                                        <p className="text-white font-medium">{currentRevaluation.examTitle}</p>
                                    </div>
                                    <div>
                                        <p className="text-white/60 text-sm">Current Status</p>
                                        <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full border ${getStatusColor(currentRevaluation.status)}`}>
                                            {React.createElement(getStatusIcon(currentRevaluation.status), { className: "w-4 h-4" })}
                                            <span className="capitalize">{currentRevaluation.status.replace('_', ' ')}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6">
                                <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
                                    <Users className="w-5 h-5 text-purple-400" />
                                    <span>Student Information</span>
                                </h3>
                                <div className="space-y-3">
                                    <div>
                                        <p className="text-white/60 text-sm">Student Name</p>
                                        <p className="text-white font-medium">{currentRevaluation.studentName}</p>
                                    </div>
                                    <div>
                                        <p className="text-white/60 text-sm">Registration Number</p>
                                        <p className="text-white font-medium">{currentRevaluation.studentRegNo}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Question and Answer Details */}
                        <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-6 mb-8">
                            <h3 className="text-xl font-semibold text-white mb-4 flex items-center space-x-2">
                                <MessageSquare className="w-5 h-5 text-green-400" />
                                <span>Question & Answer Details</span>
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-white/60 text-sm mb-2">Question</p>
                                    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4">
                                        <p className="text-white">{currentRevaluation.questionText || 'Question text not available'}</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-white/60 text-sm mb-2">Student's Answer</p>
                                        <div className="backdrop-blur-xl bg-red-500/10 border border-red-400/30 rounded-xl p-4">
                                            <p className="text-red-300 font-medium">{currentRevaluation.studentAnswerSelected}</p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-white/60 text-sm mb-2">Correct Answer</p>
                                        <div className="backdrop-blur-xl bg-green-500/10 border border-green-400/30 rounded-xl p-4">
                                            <p className="text-green-300 font-medium">{currentRevaluation.correctAnswer || 'Not available'}</p>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-white/60 text-sm mb-2">Request Description</p>
                                    <div className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-xl p-4">
                                        <p className="text-white">{currentRevaluation.requestDescription}</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-white/60 text-sm">Original Score for Question</p>
                                    <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full border bg-orange-500/20 text-orange-300 border-orange-400/30 mt-2">
                                        <span>{currentRevaluation.originalScoreForQuestion}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Review Form */}
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-white/80 text-sm font-medium mb-3">
                                        New Score for Question (0 or 1)
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={newScore}
                                            onChange={handleNewScoreInputChange}
                                            className="w-full px-4 py-3 pr-12 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all disabled:opacity-50"
                                            disabled={reviewStatus === 'rejected' || isProcessed}
                                            placeholder="0 or 1"
                                        />
                                        <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex flex-col">
                                            <button type="button" onClick={handleNewScoreIncrement} disabled={reviewStatus === 'rejected' || isProcessed} className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                                                <ChevronUp className="w-4 h-4 text-white/70 hover:text-white" />
                                            </button>
                                            <button type="button" onClick={handleNewScoreDecrement} disabled={reviewStatus === 'rejected' || isProcessed} className="px-1 py-0.5 hover:bg-white/10 rounded transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
                                                <ChevronDown className="w-4 h-4 text-white/70 hover:text-white" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <div className="relative">
                                    <label className="block text-white/80 text-sm font-medium mb-3">
                                        Set Status
                                    </label>
                                    <button
                                        ref={statusButtonRef}
                                        type="button"
                                        onClick={handleStatusDropdownToggle}
                                        className="w-full px-4 py-3 text-left backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all appearance-none cursor-pointer disabled:opacity-50"
                                        disabled={isProcessed}
                                    >
                                        {reviewStatus === 'completed' ? 'Completed' :
                                            reviewStatus === 'rejected' ? 'Rejected' :
                                                reviewStatus === 'in_review' ? 'In Review' : 'Select Status'}
                                    </button>
                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none mt-4">
                                        <svg
                                            className={`w-5 h-5 text-white/60 transition-transform duration-200 ${isStatusDropdownOpen ? 'rotate-180' : 'rotate-0'}`}
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-white/80 text-sm font-medium mb-3">
                                    Teacher Comments <span className="text-red-400">*</span>
                                </label>
                                <textarea
                                    value={teacherComments}
                                    onChange={(e) => setTeacherComments(e.target.value)}
                                    rows="4"
                                    required
                                    className="w-full px-4 py-3 backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/50 focus:outline-none focus:border-purple-400/50 focus:bg-white/15 transition-all resize-none disabled:opacity-50"
                                    placeholder="Enter your review comments..."
                                    disabled={isProcessed}
                                />
                            </div>

                            <div className="flex items-center justify-end space-x-4 pt-6 border-t border-white/10">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="backdrop-blur-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white px-6 py-3 rounded-2xl font-medium transition-all duration-300 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={loadingReview || isProcessed}
                                    className="backdrop-blur-xl bg-gradient-to-r from-green-500/20 to-blue-500/20 hover:from-green-500/30 hover:to-blue-500/30 border border-green-400/30 text-green-300 px-6 py-3 rounded-2xl font-medium transition-all duration-300 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    {loadingReview ? (
                                        <>
                                            <div className="animate-spin w-5 h-5 border-2 border-green-400 border-t-transparent rounded-full"></div>
                                            <span>Processing...</span>
                                        </>
                                    ) : isProcessed ? (
                                        <>
                                            <CheckCircle className="w-5 h-5" />
                                            <span>Already Processed</span>
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="w-5 h-5" />
                                            <span>Submit Review</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>

            {isStatusDropdownOpen && (
                <div ref={statusDropdownRef} className="fixed z-[60]" style={{ top: dropdownPosition.top, left: dropdownPosition.left, width: dropdownPosition.width }}>
                    <div className="bg-white/20 backdrop-blur-xl border border-white/30 rounded-2xl p-2 shadow-2xl">
                        <div onClick={() => { setReviewStatus('completed'); setIsStatusDropdownOpen(false); }} className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between">
                            <span>Completed</span>
                            {reviewStatus === 'completed' && <CheckCircle className="w-4 h-4 text-green-400" />}
                        </div>
                        <div onClick={() => { setReviewStatus('rejected'); setIsStatusDropdownOpen(false); }} className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between">
                            <span>Rejected</span>
                            {reviewStatus === 'rejected' && <CheckCircle className="w-4 h-4 text-green-400" />}
                        </div>
                        <div onClick={() => { setReviewStatus('in_review'); setIsStatusDropdownOpen(false); }} className="p-3 text-white rounded-xl cursor-pointer hover:bg-white/20 transition-all duration-200 flex items-center justify-between">
                            <span>In Review</span>
                            {reviewStatus === 'in_review' && <CheckCircle className="w-4 h-4 text-green-400" />}
                        </div>
                    </div>
                </div>
            )}
        </Portal>
    );
};

export default RevaluationReviewModal;