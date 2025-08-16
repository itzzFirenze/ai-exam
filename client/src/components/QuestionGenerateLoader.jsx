import React from 'react';

const QuestionGenerateLoader = () => {
   return (
      <div className="relative flex items-center justify-center w-44 h-44 font-light text-white text-lg rounded-full select-none">
         <style jsx>{`
        .loader {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          aspect-ratio: 1 / 1;
          border-radius: 50%;
          background-color: transparent;
          animation: loader-rotate 2s linear infinite;
          z-index: 0;
        }

        @keyframes loader-rotate {
          0% {
            transform: rotate(90deg);
            box-shadow:
              0 10px 20px 0 #fff inset,
              0 20px 30px 0 #ad5fff inset,
              0 60px 60px 0 #471eec inset;
          }
          50% {
            transform: rotate(270deg);
            box-shadow:
              0 10px 20px 0 #fff inset,
              0 20px 10px 0 #d60a47 inset,
              0 40px 60px 0 #311e80 inset;
          }
          100% {
            transform: rotate(450deg);
            box-shadow:
              0 10px 20px 0 #fff inset,
              0 20px 30px 0 #ad5fff inset,
              0 60px 60px 0 #471eec inset;
          }
        }

        .loader-letter {
          display: inline-block;
          opacity: 0.4;
          transform: translateY(0);
          animation: loader-letter-anim 2s infinite;
          z-index: 1;
          border-radius: 50ch;
          border: none;
        }

        .loader-letter:nth-of-type(1) { animation-delay: 0s; }
        .loader-letter:nth-of-type(2) { animation-delay: 0.1s; }
        .loader-letter:nth-of-type(3) { animation-delay: 0.2s; }
        .loader-letter:nth-of-type(4) { animation-delay: 0.3s; }
        .loader-letter:nth-of-type(5) { animation-delay: 0.4s; }
        .loader-letter:nth-of-type(6) { animation-delay: 0.5s; }
        .loader-letter:nth-of-type(7) { animation-delay: 0.6s; }
        .loader-letter:nth-of-type(8) { animation-delay: 0.7s; }
        .loader-letter:nth-of-type(9) { animation-delay: 0.8s; }
        .loader-letter:nth-of-type(10) { animation-delay: 0.9s; }

        @keyframes loader-letter-anim {
          0%, 100% {
            opacity: 0.4;
            transform: translateY(0);
          }
          20% {
            opacity: 1;
            transform: scale(1.15);
          }
          40% {
            opacity: 0.7;
            transform: translateY(0);
          }
        }
      `}</style>

         <div className="loader" />
         <span className="loader-letter">G</span>
         <span className="loader-letter">e</span>
         <span className="loader-letter">n</span>
         <span className="loader-letter">e</span>
         <span className="loader-letter">r</span>
         <span className="loader-letter">a</span>
         <span className="loader-letter">t</span>
         <span className="loader-letter">i</span>
         <span className="loader-letter">n</span>
         <span className="loader-letter">g</span>
      </div>
   );
};

export default QuestionGenerateLoader;