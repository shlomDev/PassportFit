package dev.shlom.passportfit;

import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.Arrays;

public final class MainActivity extends Activity {
    private static final String ROOT = "https://appassets.androidplatform.net/";
    private static final String CAMERA = android.Manifest.permission.CAMERA;
    private WebView web;
    private PermissionRequest pending;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        FrameLayout frame = new FrameLayout(this);
        frame.setOnApplyWindowInsetsListener((view,i)->{
            view.setPadding(i.getSystemWindowInsetLeft(), i.getSystemWindowInsetTop(),
                i.getSystemWindowInsetRight(), i.getSystemWindowInsetBottom());
            return i;
        });
        web = new WebView(this);
        frame.addView(web);
        setContentView(frame);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new Export(), "PassportAndroid");
        web.setWebViewClient(new WebViewClient(){
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req){
                String u = req.getUrl().toString();
                for(String file : new String[]{"index.html","app.js"}) {
                    if(u.equals(ROOT+file)) try {
                        return new WebResourceResponse(file.endsWith(".js")?"application/javascript":"text/html",
                            "UTF-8",getAssets().open(file));
                    } catch(IOException ignored) {}
                }
                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req){
                Uri uri = req.getUrl();
                if(req.hasGesture() && "https".equals(uri.getScheme()) &&
                   Arrays.asList("travel.state.gov","www.gov.uk","www.gov.il").contains(uri.getHost())){
                    try {startActivity(new Intent(Intent.ACTION_VIEW,uri));}
                    catch(ActivityNotFoundException ignored){}
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest r){
                if(!Uri.parse(ROOT).getHost().equals(r.getOrigin().getHost()) ||
                   !"https".equals(r.getOrigin().getScheme()) || pending!=null ||
                   !Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)){
                    r.deny(); return;
                }
                pending=r;
                if(checkSelfPermission(CAMERA)==PackageManager.PERMISSION_GRANTED) finishPermission();
                else requestPermissions(new String[]{CAMERA},10);
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest r){
                if(pending==r)pending=null;
            }
        });
        web.loadUrl(ROOT+"index.html");
    }
    private void finishPermission(){
        PermissionRequest r=pending;
        pending=null;
        if(r==null)return;
        if(checkSelfPermission(CAMERA)==PackageManager.PERMISSION_GRANTED)
            r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
        else r.deny();
    }
    @Override public void onRequestPermissionsResult(int code,String[] names,int[] grants){
        super.onRequestPermissionsResult(code,names,grants);
        if(code==10)finishPermission();
    }
    public final class Export {
        @JavascriptInterface public boolean save(String data){
            if(data==null || data.length()>24000000)return false;
            ContentResolver resolver=getContentResolver();
            Uri dest=null;
            try {
                byte[] bytes=Base64.decode(data,Base64.DEFAULT);
                if(bytes.length<4 || bytes[0]!=-1 || bytes[1]!=(byte)216)return false;
                ContentValues fields=new ContentValues();
                fields.put(MediaStore.MediaColumns.DISPLAY_NAME,"PassportFit-"+System.currentTimeMillis()+".jpg");
                fields.put(MediaStore.MediaColumns.MIME_TYPE,"image/jpeg");
                fields.put(MediaStore.MediaColumns.IS_PENDING,1);
                dest=resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI,fields);
                if(dest==null)return false;
                try(OutputStream out=resolver.openOutputStream(dest)){out.write(bytes);}
                fields.clear();
                fields.put(MediaStore.MediaColumns.IS_PENDING,0);
                if(resolver.update(dest,fields,null,null)!=1)throw new IOException();
                return true;
            }catch(Exception e){
                if(dest!=null)try{resolver.delete(dest,null,null);}catch(Exception ignored){}
                return false;
            }
        }
    }
    @Override protected void onStop(){
        if(pending==null)web.evaluateJavascript("if(typeof home==='function')home()",null);
        super.onStop();
    }
    @Override protected void onDestroy(){
        if(pending!=null)pending.deny();
        web.destroy();
        super.onDestroy();
    }
}
