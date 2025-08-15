package com.twod.campaign.modules.google.order;

import com.google.api.ads.admanager.axis.factory.AdManagerServices;
import com.google.api.ads.admanager.axis.utils.v202505.StatementBuilder;
import com.google.api.ads.admanager.axis.v202505.Order;
import com.google.api.ads.admanager.axis.v202505.OrderPage;
import com.google.api.ads.admanager.axis.v202505.OrderServiceInterface;
import com.google.api.ads.admanager.lib.client.AdManagerSession;
import com.google.api.ads.common.lib.conf.ConfigurationLoadException;
import com.google.api.ads.common.lib.exception.OAuthException;
import com.google.api.ads.common.lib.exception.ValidationException;
import com.twod.campaign.modules.google.oauth.OAuthService;
import org.springframework.stereotype.Service;

import java.rmi.RemoteException;

@Service
public class OrderService {
    OAuthService oauth = OAuthService.getInstance();
    AdManagerServices adManagerServices = oauth.getAdManagerServices();
    AdManagerSession session = oauth.getSession();

    public OrderService() throws ValidationException, ConfigurationLoadException, OAuthException {
    }

    public Order getOrderById(String orderId) throws RemoteException, RemoteException {
        OrderServiceInterface orderService = adManagerServices.get(session, OrderServiceInterface.class);

        StatementBuilder statementBuilder = new StatementBuilder()
                .where("id = :id")
                .withBindVariableValue("id", orderId)
                .limit(1);

        OrderPage page = orderService.getOrdersByStatement(statementBuilder.toStatement());

        if (page.getResults() != null && page.getResults().length > 0) {
            return page.getResults()[0];
        }

        return null;
    }
}
