package com.twod.campaign.modules.google.oauth;

import com.google.api.ads.admanager.axis.factory.AdManagerServices;
import com.google.api.ads.admanager.lib.client.AdManagerSession;
import com.google.api.ads.common.lib.auth.OfflineCredentials;
import com.google.api.ads.common.lib.conf.ConfigurationLoadException;
import com.google.api.ads.common.lib.exception.OAuthException;
import com.google.api.ads.common.lib.exception.ValidationException;
import com.google.api.client.auth.oauth2.Credential;

public class OAuthService {
    private static OAuthService instance;
    private final AdManagerServices adManagerServices;
    private final AdManagerSession session;

    private OAuthService() throws ConfigurationLoadException, ValidationException, OAuthException {
        Credential oAuth2Credential = new OfflineCredentials.Builder()
                .forApi(OfflineCredentials.Api.AD_MANAGER)
                .fromFile()
                .build()
                .generateCredential();

        this.session = new AdManagerSession.Builder()
                .fromFile()
                .withOAuth2Credential(oAuth2Credential)
                .build();

        this.adManagerServices = new AdManagerServices();
    }

    public static synchronized OAuthService getInstance() throws ConfigurationLoadException, ValidationException, OAuthException {
        if (instance == null) {
            instance = new OAuthService();
        }

        return instance;
    }

    public AdManagerServices getAdManagerServices() {
        return adManagerServices;
    }

    public AdManagerSession getSession() {
        return session;
    }
}
