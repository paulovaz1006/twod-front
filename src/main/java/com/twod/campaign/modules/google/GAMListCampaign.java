package com.twod.campaign.modules.google;

import com.google.api.ads.admanager.axis.v202505.Order;
import com.google.api.ads.admanager.axis.v202505.LineItem;

import com.twod.campaign.dto.ReportCampaignDTO;
import com.twod.campaign.modules.google.lineItems.LineItemService;
import com.twod.campaign.modules.google.order.OrderService;
import com.twod.campaign.modules.google.report.GAMReportService;
import com.twod.campaign.modules.google.user.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.rmi.RemoteException;
import java.util.ArrayList;
import java.util.List;

@Service
public class GAMListCampaign {
    @Autowired
    private LineItemService lineItemService;

    @Autowired
    private GAMReportService reportService;

    @Autowired
    private OrderService orderService;

    @Autowired
    private UserService userService;

    public List<ReportCampaignDTO> getCampaigns() {
        try {
            List<LineItem> lineItems = lineItemService.getAllLineItems();
            List<ReportCampaignDTO> result = new ArrayList<>();

            for (LineItem lineItem : lineItems) {
                if(lineItem.getStatus().toString().equals("DELIVERING")) {
                    LineItem li = lineItem;
                    Long id = li.getId();

                    Order orderCampaign = orderService.getOrderById(li.getOrderId().toString());
                    String managerName = userService.getManagerNameByTraffickerId(orderCampaign.getTraffickerId().toString());
                    Object getReportByCampaign = reportService.getReportInfoByCampaign(li.getOrderId());

                    ReportCampaignDTO reportCampaignDTO = new ReportCampaignDTO();
                    String project = lineItem.getOrderName();
                    Integer impressions = Math.toIntExact(li.getStats().getImpressionsDelivered());
                    Integer clicks = Math.toIntExact(li.getStats().getClicksDelivered());
                    Double investment = 0.0;
                    Double revenue = li.getCostPerUnit().getMicroAmount() / 1_000_000.0 * impressions;
                    Double cpc = clicks != 0 ? revenue / clicks : 0.0;
                    Double cpr = impressions != 0 ? revenue / impressions : 0.0;
                    Double ctr = impressions != 0 ? clicks.doubleValue() / impressions : 0.0;
                    Double ecpm = impressions != 0 ? revenue / impressions * 1000 : 0.0;
                    Double viewability = impressions != 0 ? li.getStats().getViewableImpressionsDelivered() / (double) impressions : 0.0;
                    Double profit = revenue - investment;
                    Double roi = profit / investment * 100;
                    String origin = "GAM";
                    String actions = "Não definida";

                    reportCampaignDTO.setId(id.toString());
                    reportCampaignDTO.setProject(project);
                    reportCampaignDTO.setImpressions(impressions);
                    reportCampaignDTO.setClicks(clicks);
                    reportCampaignDTO.setInvestment(investment);
                    reportCampaignDTO.setRevenue(revenue);
                    reportCampaignDTO.setCpc(cpc);
                    reportCampaignDTO.setCpr(cpr);
                    reportCampaignDTO.setCtr(ctr);
                    reportCampaignDTO.setEcpm(ecpm);
                    reportCampaignDTO.setViewability(viewability);
                    reportCampaignDTO.setProfit(profit);
                    reportCampaignDTO.setRoi(roi);
                    reportCampaignDTO.setOrigin(origin);
                    reportCampaignDTO.setActions(actions);

                    System.out.print("managerName: "+ managerName + "\n");
                    reportCampaignDTO.setManager(managerName);

                    result.add(reportCampaignDTO);
                }
            }

            return result;
        } catch (RemoteException e) {
            System.err.printf("Request failed unexpectedly due to RemoteException: %s%n", e);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }

        return null;
    }
}
