package com.twod.campaign.modules.google.user;

import com.google.api.ads.admanager.axis.factory.AdManagerServices;
import com.google.api.ads.admanager.axis.utils.v202505.StatementBuilder;
import com.google.api.ads.admanager.axis.v202505.UserPage;
import com.google.api.ads.admanager.axis.v202505.UserServiceInterface;
import com.google.api.ads.admanager.lib.client.AdManagerSession;
import com.google.api.ads.common.lib.conf.ConfigurationLoadException;
import com.google.api.ads.common.lib.exception.OAuthException;
import com.google.api.ads.common.lib.exception.ValidationException;
import com.twod.campaign.modules.google.oauth.OAuthService;
import org.springframework.stereotype.Service;

@Service
public class UserService {
    OAuthService oauth = OAuthService.getInstance();
    AdManagerServices adManagerServices = oauth.getAdManagerServices();
    AdManagerSession session = oauth.getSession();

    public UserService() throws ValidationException, ConfigurationLoadException, OAuthException {
    }

    public String getManagerNameByTraffickerId(String traffickerId) throws Exception {
        UserServiceInterface userService = adManagerServices.get(this.session, UserServiceInterface.class);

        StatementBuilder statementBuilder = new StatementBuilder()
                .where("id = :id")
                .withBindVariableValue("id", traffickerId);

        UserPage page = userService.getUsersByStatement(statementBuilder.toStatement());
        System.out.print("page.getResults()" +page.getResults());
        if (page.getResults() != null && page.getResults().length > 0) {
            System.out.print("OI"+page.getResults());
            return page.getResults()[0].getName();
        }

        return null;
    }
}
