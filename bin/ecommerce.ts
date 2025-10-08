#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { EcommerceStack } from '../lib/ecommerce-stack';
import { ProductsAppStack } from '../lib/products/productsApp-stack';
import { ProductsDb } from '../lib/products/productsDb';
import { ProductsLayerStack } from '../lib/products/productsLayer-stack'; 
import { CustomersLayerStack } from '../lib/customer/customerLayer-stack';
import { CustomerDb } from '../lib/customer/customerDb';
import { CustomerAppStack } from '../lib/customer/customersApp-stack';
import { OrdersLayerStack } from '../lib/orders/orderLayerStack';
import { OrdersDb } from '../lib/orders/ordersDb';
import { OrdersAppStack } from '../lib/orders/ordersApp-stack';
import { ConsumerQueueStack } from '../lib/consumer/consumerQueueStack';

const app = new cdk.App();
 const env: cdk.Environment = {
   account: "576463325238" ,
   region: "us-east-1"
 }

 const tags = {
   cost: "Ecommerce_Sales" ,
   team: "marcioadrleal"
 }
 
 // Products Initial
 const productsLayerStack = new ProductsLayerStack(app,"MainProductStackLayer",{env , tags})
 const productsDb = new ProductsDb(app,"ProductsDb",{env , tags});
 const producsAppStack = new ProductsAppStack(app,"ProductAppStack",{ productDb: productsDb.productsDb , env , tags });
 productsLayerStack.addDependency(productsDb);
 producsAppStack.addDependency(productsLayerStack);
 producsAppStack.addDependency(productsDb);
 
 // Products Final

 // Customer Initial
 const customersLayerStack = new CustomersLayerStack(app,"MainCustomerStackLayer",{env , tags})
 const customerDb = new CustomerDb(app,"CustomersDb",{env , tags});
 const customerAppStack = new CustomerAppStack(app,"CustomerAppStack",{  database: customerDb.customerDb , env , tags });
 customersLayerStack.addDependency(customerDb);
 customerAppStack.addDependency(customersLayerStack);
 customerAppStack.addDependency(customerDb);
 

 // Customer Final

 // Order Initial
const ordersLayerStack = new OrdersLayerStack(app,"MainOrderStackLayer",{env , tags})
const orderDb = new OrdersDb(app,"OrdersDb",{env , tags});
const orderAppStack = new OrdersAppStack(app,"OrderAppStack",
  { database_product: productsDb.productsDb ,
    database_customer: customerDb.customerDb ,
    database_order: orderDb.ordersDb ,
     env , tags });
 ordersLayerStack.addDependency(orderDb);
 orderAppStack.addDependency(ordersLayerStack);
 orderAppStack.addDependency(orderDb);
 // Order Final

const consumerStack = new ConsumerQueueStack(app,"ConsumerStack",{env ,tags});


 const ecommerceStack = new EcommerceStack(app,"GatewayECommerce",
  { productsHandler: producsAppStack.productHandler ,  
    customersHandler: customerAppStack.customerHandle ,  
    ordersHandler: orderAppStack.orderHandler ,
    consumerHandler: consumerStack.consumerQueue ,
    env , tags });
 ecommerceStack.addDependency(ecommerceStack);

