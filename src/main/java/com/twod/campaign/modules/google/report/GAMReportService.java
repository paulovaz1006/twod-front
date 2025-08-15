package com.twod.campaign.modules.google.report;

import com.google.api.ads.admanager.axis.factory.AdManagerServices;
import com.google.api.ads.admanager.axis.utils.v202505.ReportDownloader;
import com.google.api.ads.admanager.axis.utils.v202505.StatementBuilder;
import com.google.api.ads.common.lib.auth.OfflineCredentials;
import com.google.api.ads.common.lib.auth.OfflineCredentials.Api;
import com.google.api.ads.admanager.lib.client.AdManagerSession;
import com.google.api.client.auth.oauth2.Credential;
import com.twod.campaign.modules.google.oauth.OAuthService;
import org.springframework.stereotype.Service;

import java.io.*;
import java.rmi.RemoteException;

import static com.google.api.ads.common.lib.utils.Builder.DEFAULT_CONFIGURATION_FILENAME;

import com.google.api.ads.admanager.axis.v202505.ApiError;
import com.google.api.ads.admanager.axis.v202505.ApiException;
import com.google.api.ads.admanager.axis.v202505.Column;
import com.google.api.ads.admanager.axis.v202505.DateRangeType;
import com.google.api.ads.admanager.axis.v202505.Dimension;
import com.google.api.ads.admanager.axis.v202505.ExportFormat;
import com.google.api.ads.admanager.axis.v202505.ReportDownloadOptions;
import com.google.api.ads.admanager.axis.v202505.ReportJob;
import com.google.api.ads.admanager.axis.v202505.ReportQuery;
import com.google.api.ads.admanager.axis.v202505.ReportServiceInterface;
import com.google.api.ads.admanager.lib.utils.ReportCallback;
import com.google.api.ads.common.lib.conf.ConfigurationLoadException;
import com.google.api.ads.common.lib.exception.OAuthException;
import com.google.api.ads.common.lib.exception.ValidationException;
import com.google.common.io.Files;
import com.google.common.io.Resources;

import java.net.URL;
import java.util.zip.GZIPInputStream;

@Service
public class GAMReportService {
    OAuthService oauth = OAuthService.getInstance();
    AdManagerServices adManagerServices = oauth.getAdManagerServices();
    AdManagerSession session = oauth.getSession();

    public GAMReportService() throws ValidationException, ConfigurationLoadException, OAuthException {
    }

    public static String readFirstDataLine(String gzFilePath) {
        try (FileInputStream fis = new FileInputStream(gzFilePath);
             GZIPInputStream gis = new GZIPInputStream(fis);
             InputStreamReader isr = new InputStreamReader(gis);
             BufferedReader br = new BufferedReader(isr)) {

            // Pula o header
            br.readLine();

            // Lê a primeira linha com dados
            String firstDataLine = br.readLine();
            System.out.print("firstDataLine: " + firstDataLine);
            return firstDataLine;

        } catch (IOException e) {
            e.printStackTrace();
            return null;
        }
    }

    public String getReportByCampaign(long campaignId) {
        try {
            ReportServiceInterface reportService = adManagerServices.get(session, ReportServiceInterface.class);

            ReportQuery reportQuery = new ReportQuery();
            reportQuery.setDimensions(new Dimension[] {
                    Dimension.COUNTRY_NAME,
                    Dimension.ORDER_ID,
                    Dimension.ORDER_NAME,
                    Dimension.LINE_ITEM_ID,
                    Dimension.LINE_ITEM_NAME,
                    Dimension.DATE
            });
            reportQuery.setColumns(new Column[] {
                    Column.AD_SERVER_CPM_AND_CPC_REVENUE,
                    Column.AD_SERVER_IMPRESSIONS,
                    Column.AD_SERVER_CLICKS,
                    Column.AD_SERVER_CTR,
                    Column.AD_SERVER_ALL_REVENUE,
                    Column.AD_SERVER_WITHOUT_CPD_AVERAGE_ECPM,
                    Column.AD_SERVER_ACTIVE_VIEW_ELIGIBLE_IMPRESSIONS,
                    Column.TOTAL_ACTIVE_VIEW_MEASURABLE_IMPRESSIONS_RATE
            });
            reportQuery.setDateRangeType(DateRangeType.LAST_MONTH);

            StatementBuilder statementBuilder = new StatementBuilder()
                    .where("ORDER_ID = :orderId")
                    .withBindVariableValue("orderId", campaignId);

            reportQuery.setStatement(statementBuilder.toStatement());

            ReportJob reportJob = new ReportJob();
            reportJob.setReportQuery(reportQuery);
            reportJob = reportService.runReportJob(reportJob);

            ReportDownloader reportDownloader = new ReportDownloader(reportService, reportJob.getId());
            reportDownloader.waitForReportReady();

            String relativePath = "./tmp/reports/";
            File reportsDir = new File(relativePath);
            if (!reportsDir.exists()) {
                reportsDir.mkdirs();
            }

            String fileName = String.format("report_%d.csv.gz", campaignId);
            File file = new File(reportsDir, fileName);

            ReportDownloadOptions options = new ReportDownloadOptions();
            options.setExportFormat(ExportFormat.CSV_DUMP);
            options.setUseGzipCompression(true);

            URL url = reportDownloader.getDownloadUrl(options);
            Resources.asByteSource(url).copyTo(Files.asByteSink(file));

            System.out.printf("Relatório salvo em: %s%n", file.getAbsolutePath());
            return file.getAbsolutePath();
        } catch (Exception e) {
            System.err.println("Erro ao gerar relatório:");
            e.printStackTrace();
            return "erro";
        }
    }

    public Object getReportInfoByCampaign(Long orderId) {
        String filePathReport = getReportByCampaign(orderId);
        String infoReport = readFirstDataLine(filePathReport);
        System.out.print("report: " + infoReport + "\n");
        return null;
    }
}
