import React from 'react';

const Message = ({ variant = 'info', children }) => {
   const getVariantClass = (variant) => {
      switch (variant) {
         case 'danger':
            return 'alert-danger';
         case 'success':
            return 'alert-success';
         case 'warning':
            return 'alert-warning';
         case 'info':
         default:
            return 'alert-info';
      }
   };

   return (
      <div className={`alert ${getVariantClass(variant)} alert-dismissible`} role="alert">
         {children}
      </div>
   );
};

export default Message;