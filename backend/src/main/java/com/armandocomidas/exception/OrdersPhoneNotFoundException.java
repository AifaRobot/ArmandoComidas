package com.armandocomidas.exception;

public class OrdersPhoneNotFoundException extends RuntimeException {

    public OrdersPhoneNotFoundException() {
        super("This Phone do not have orders");
    }
}
