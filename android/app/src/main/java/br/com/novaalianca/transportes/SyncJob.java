package br.com.novaalianca.transportes;
import android.app.job.*;import android.content.*;
public class SyncJob extends JobService {
static final int JOB=32011;static void schedule(Context c){((JobScheduler)c.getSystemService(JOB_SCHEDULER_SERVICE)).schedule(new JobInfo.Builder(JOB,new ComponentName(c,SyncJob.class)).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).setPersisted(true).setBackoffCriteria(30000,JobInfo.BACKOFF_POLICY_EXPONENTIAL).build());}
@Override public boolean onStartJob(JobParameters p){new Thread(()->{boolean retry=false;try{retry=NativeSync.send(this);}catch(Exception e){retry=true;}jobFinished(p,retry);},"nova-sync").start();return true;}
@Override public boolean onStopJob(JobParameters p){return true;}}
