package com.twod.campaign.modules.report;

import com.twod.campaign.dto.ReportCampaignDTO;
import com.twod.campaign.modules.facebook.ReportCampaignService;
import com.twod.campaign.modules.google.GAMListCampaign;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.rmi.RemoteException;
import java.util.ArrayList;
import java.util.List;

@Service
public class ReportService {
    @Autowired
    private ReportCampaignService facebookService;

    @Autowired
    private GAMListCampaign googleService;

    public List<ReportCampaignDTO> list() throws RemoteException {
       // List<ReportCampaignDTO> gam = googleService.getCampaigns();
        List<ReportCampaignDTO> fb = facebookService.getCampaigns();
        List<ReportCampaignDTO> list = new ArrayList<>();

        //list.addAll(gam);
        list.addAll(fb);

        return list;
    }
}
