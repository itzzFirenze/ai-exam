import React from 'react';

const Loader = () => {
   return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '200px' }}>
         <div className="spinner-border text-primary" role="status">
            <div className="flex items-center w-10 h-10 border-4 border-t-blue-500 border-gray-300 rounded-full animate-spin"
            ></div>
         </div>
      </div>
   );
};

export default Loader;