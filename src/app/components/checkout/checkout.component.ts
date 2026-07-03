import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CartService } from '../../services/cart.service';
import { CheckoutService } from '../../services/checkout.service';
import { Purchaseorder } from '../../dto/purchaseorder';
import { Orderitems } from '../../dto/orderitems';
import { Order } from '../../dto/order';
import { PaymenttService } from '../../services/paymentt.service';
import { PaymentCallback } from '../../dto/payment-callback';

@Component({
  selector: 'app-checkout',
    standalone: true,
  imports: [CommonModule,RouterModule,ReactiveFormsModule],
  templateUrl: './checkout.component.html',
  styleUrl: './checkout.component.css'
})
export class CheckoutComponent implements OnInit {

  checkoutFormGroup!: FormGroup;

  totalPrice: number = 0;
  totalQuantity: number = 0;

  constructor(private formBuilder: FormBuilder,
    private cartService: CartService,
    private checkoutService: CheckoutService,
    private paymetService: PaymenttService,
    private router:Router
  ) { }

  ngOnInit(): void {

    this.reviewCartDetails()

    this.checkoutFormGroup = this.formBuilder.group({
      customer: this.formBuilder.group({
        name: [''],
        email: [''],
        phoneNo: ['']
      }),

      address: this.formBuilder.group({
        street: [''],
        city: [''],
        state: [''],
        houseNum: [''],
        zipCode: ['']
      }),
    })

  }

  get getName() { return this.checkoutFormGroup.get('customer.name'); }
  get email() { return this.checkoutFormGroup.get('customer.email'); }
  get phno() { return this.checkoutFormGroup.get('customer.phno'); }

get addressStreet() { return this.checkoutFormGroup.get('address.street'); }
  get addressCity() { return this.checkoutFormGroup.get('address.city'); }
  get adressState() { return this.checkoutFormGroup.get('address.state'); }
  get addressZipCode() { return this.checkoutFormGroup.get('address.zipCode'); }
  get addressHouseNum() { return this.checkoutFormGroup.get('address.houseNum'); }

  onSubmit() {

    // setup order
    console.log(this.totalQuantity+"---price and quantiy==="+this.totalPrice);
    let order = new Order(this.totalQuantity, this.totalPrice);


    // setup order items
    const cartItems = this.cartService.cartItems;
    let orderItems: Orderitems[] = cartItems.map(tempCartItem => new Orderitems(tempCartItem.imageUrl!, tempCartItem.unitPrice!, tempCartItem.quantity, tempCartItem.id!));


    // setup purchase  order
    let purchase = new Purchaseorder();

    // set customer data to purchase order
    purchase.customer = this.checkoutFormGroup.controls['customer'].value;

    // set address data to purchase order
    purchase.address = this.checkoutFormGroup.controls['address'].value;

    // set order
    purchase.order = order;

    // set order items 
    purchase.orderItems = orderItems;

    // make backend api call
    console.log("---purchaar==="+purchase);
    this.checkoutService.placeOrder(purchase).subscribe(response => {
      const responseData = response.data;
      console.log(responseData.razorpayOrderId);
      // Payment Gateway configuration
      this.razorpayOrderId=responseData.razorpayOrderId;
       this.paymetService.processPayment(responseData.razorpayOrderId, 
        this.totalPrice);
        this.cartService.clearCart();
        this.router.navigateByUrl('order-confirmation');
    })

  }
     razorpayOrderId:string="";
   onPaymentSuccess(response: any){
    console.log("payment success");
    alert("payment-success");
    console.log("-1--"+this.razorpayOrderId);
    console.log("---3----"+response.razorpay_payment_id)
    let paymentCallback=new PaymentCallback(response.razorpayOrderId,response.razorpay_payment_id,"");
    this.checkoutService.confirmOrder(paymentCallback).subscribe(res=>{
      const respd=res.data;
      console.log("after order confirmation"+respd);
    });
  }

  reviewCartDetails() {

    this.cartService.totalPrice.subscribe(
      data => {
        console.log("the prrice="+data);
        this.totalPrice = data;
      }
    );
    this.cartService.totalQuanity.subscribe(
      data => {
         console.log("the totalQuantity="+data);
        this.totalQuantity = data;
      }
    );
  }
}