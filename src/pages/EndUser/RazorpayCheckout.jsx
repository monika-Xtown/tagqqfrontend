const RazorpayCheckout = ({ orderDetails, onSuccess }) => {
  const loadRazorpayScript = () =>
    new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });

  const handlePayment = async () => {
    const res = await loadRazorpayScript();
    if (!res) return alert("Razorpay SDK failed to load");

    const options = {
      key: "rzp_test_eMic8CRvCtMHHj", 
      amount: orderDetails.amount_due,
      currency: "INR",
      name: "XTown Technologies",
      description: "QR Code Subscription",
      order_id: orderDetails.id,
      handler: (response) => {
        console.log("Payment response", response);
        onSuccess(response);
      },
      prefill: {
        name: "Leo Das",
        email: "gnanaparthiban9655@gmail.com",
        contact: "6369486726",
      },
      theme: {
        color: "#3399cc",
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  return (
    <button
      onClick={handlePayment}
      style={{
        padding: "8px 16px",
        background: "#1890ff",
        color: "#fff",
        borderRadius: 6,
        border: "none",
        cursor: "pointer",
      }}
    >
      Pay ₹{orderDetails.amount_due}
    </button>
  );
};

export default RazorpayCheckout;
