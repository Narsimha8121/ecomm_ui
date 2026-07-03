import { Injectable } from '@angular/core';
import { PaymentCallback } from '../dto/payment-callback';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { AppConstants } from '../../app.constants';

@Injectable({
  providedIn: 'root'
})
export class PaymenttService {

  private RAZORPAY_KEY = 'rzp_test_SQI5dfY2Ph3c9l'; // Replace with your Razorpay key
  constructor(private httpClient: HttpClient) { }

   processPayment(orderId: string, amount: number): void {
console.log("---------order_id======="+orderId);
    const options: any = {
      key: this.RAZORPAY_KEY,
      amount: amount * 100,
      currency: 'INR',
      name: 'NTB IT',
      description: 'Ecommerce order',
      order_id: orderId,
      handler: (response:any)=>{
        console.log("-----console.log(orderId)---"+orderId);
        
        if(response && response.razorpay_payment_id){
          console.log(response.razorpay_payment_id+"----9999Before calling api "+orderId);
          const paymentpayload={
         rzorPayOrderId:orderId,
         razorPaymentId:response.razorpay_payment_id,
         razorPaySignature:response.razorpay_signature
        };
          
          this.paymentCallBack(paymentpayload);
        }
      },
      prefill: {
        name: 'NTB IT',
        email: 'info@ntb.in',
        contact: '9797979'
      },
      notes: {
        addres: 'Customer Address'

      },
      theme: {
        "color": "#3399cc"
      }
    };

    const rzp1 = new Razorpay(options);
    rzp1.open();

  }

 


   paymentCallBack(paymentCallBack:PaymentCallback):void{
console.log("Bckend api call for payent calll back.......");
this.httpClient.put<PaymentCallback>(AppConstants.ORDER_ENDPOINT, paymentCallBack)
     .subscribe({
      next: (reponse)=>console.log("Payment callbaack  succrss",reponse),
      error: (error)=>console.error("Payment callbaack  succrss",error)
     });

 }

}
