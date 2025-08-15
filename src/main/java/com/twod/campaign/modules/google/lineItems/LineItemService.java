package com.twod.campaign.modules.google.lineItems;

import com.google.api.ads.admanager.axis.factory.AdManagerServices;
import com.google.api.ads.admanager.axis.utils.v202505.StatementBuilder;
import com.google.api.ads.admanager.axis.v202505.*;
import com.google.api.ads.admanager.lib.client.AdManagerSession;
import com.google.api.ads.common.lib.conf.ConfigurationLoadException;
import com.google.api.ads.common.lib.exception.OAuthException;
import com.google.api.ads.common.lib.exception.ValidationException;
import com.twod.campaign.modules.google.oauth.OAuthService;
import org.springframework.stereotype.Service;

import java.rmi.RemoteException;
import java.util.ArrayList;
import java.util.List;

@Service
public class LineItemService {
    OAuthService oauth = OAuthService.getInstance();
    AdManagerServices adManagerServices = oauth.getAdManagerServices();
    AdManagerSession session = oauth.getSession();

    public LineItemService() throws ValidationException, ConfigurationLoadException, OAuthException {
    }

    public List<LineItem> getAllLineItems() throws RemoteException {
        List<LineItem> lineItems = new ArrayList<>();

        LineItemServiceInterface lineItemService =
                adManagerServices.get(session, LineItemServiceInterface.class);

        StatementBuilder statementBuilder = new StatementBuilder()
                .orderBy("id ASC")
                .limit(StatementBuilder.SUGGESTED_PAGE_LIMIT);

        int totalResultSetSize = 0;

        do {
            LineItemPage page = lineItemService.getLineItemsByStatement(statementBuilder.toStatement());

            if (page.getResults() != null) {
                totalResultSetSize = page.getTotalResultSetSize();
                for (LineItem lineItem : page.getResults()) {
                    lineItems.add(lineItem);
                }
            }

            statementBuilder.increaseOffsetBy(StatementBuilder.SUGGESTED_PAGE_LIMIT);
        } while (statementBuilder.getOffset() < totalResultSetSize);

        return lineItems;
    }
}
