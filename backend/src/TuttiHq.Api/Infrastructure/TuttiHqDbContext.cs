using Microsoft.EntityFrameworkCore;
using TuttiHq.Api.Domain;

namespace TuttiHq.Api.Infrastructure;

/// <summary>EF Core (SQLite) system of record for the Tutti HQ workspace (L2-041).</summary>
public sealed class TuttiHqDbContext(DbContextOptions<TuttiHqDbContext> options) : DbContext(options)
{
    public DbSet<WorkspaceSettings> Settings => Set<WorkspaceSettings>();
    public DbSet<TrustedFolder> TrustedFolders => Set<TrustedFolder>();
    public DbSet<Dashboard> Dashboards => Set<Dashboard>();
    public DbSet<DashboardCard> Cards => Set<DashboardCard>();
    public DbSet<Meeting> Meetings => Set<Meeting>();
    public DbSet<Approval> Approvals => Set<Approval>();
    public DbSet<ScheduledJob> ScheduledJobs => Set<ScheduledJob>();
    public DbSet<TelemetryMetric> Telemetry => Set<TelemetryMetric>();
    public DbSet<LifeArea> LifeAreas => Set<LifeArea>();
    public DbSet<FamilyMember> FamilyMembers => Set<FamilyMember>();
    public DbSet<WorkspaceTask> Tasks => Set<WorkspaceTask>();
    public DbSet<Agent> Agents => Set<Agent>();
    public DbSet<Conversation> Conversations => Set<Conversation>();
    public DbSet<ChatMessage> Messages => Set<ChatMessage>();
    public DbSet<UploadedFile> Uploads => Set<UploadedFile>();
    public DbSet<Document> Documents => Set<Document>();
    public DbSet<Video> Videos => Set<Video>();
    public DbSet<AuditEvent> AuditEvents => Set<AuditEvent>();
    public DbSet<DueQLedgerEntry> DueQEntries => Set<DueQLedgerEntry>();
    public DbSet<DueQRecurringRule> DueQRules => Set<DueQRecurringRule>();
    public DbSet<SavedOuting> SavedOutings => Set<SavedOuting>();
    public DbSet<LifeAreaEntry> LifeAreaEntries => Set<LifeAreaEntry>();
    public DbSet<SharedFamilyWeekEvent> SharedFamilyWeekEvents => Set<SharedFamilyWeekEvent>();
    public DbSet<NutritionDailyState> NutritionDailyStates => Set<NutritionDailyState>();
    public DbSet<Project> Projects => Set<Project>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<WorkspaceSettings>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).ValueGeneratedNever();
        });

        modelBuilder.Entity<TrustedFolder>().HasKey(x => x.Id);

        modelBuilder.Entity<Dashboard>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasMany(x => x.Cards).WithOne().HasForeignKey(c => c.DashboardId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<DashboardCard>().HasKey(x => x.Id);

        modelBuilder.Entity<Meeting>().HasKey(x => x.Id);
        modelBuilder.Entity<Approval>().HasKey(x => x.Id);
        modelBuilder.Entity<ScheduledJob>().HasKey(x => x.Id);
        modelBuilder.Entity<TelemetryMetric>().HasKey(x => x.Id);
        modelBuilder.Entity<LifeArea>().HasKey(x => x.Id);
        modelBuilder.Entity<FamilyMember>().HasKey(x => x.Id);

        modelBuilder.Entity<WorkspaceTask>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => new { x.OwnerKind, x.OwnerId });
        });

        modelBuilder.Entity<Agent>().HasKey(x => x.Id);

        modelBuilder.Entity<Conversation>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.UpdatedAtUtc);
            e.HasMany(x => x.Messages).WithOne().HasForeignKey(m => m.ConversationId).OnDelete(DeleteBehavior.Cascade);
        });
        modelBuilder.Entity<ChatMessage>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => new { x.ConversationId, x.Sequence });
        });

        modelBuilder.Entity<UploadedFile>().HasKey(x => x.Id);

        modelBuilder.Entity<Document>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Position);
        });
        modelBuilder.Entity<Video>().HasKey(x => x.Id);

        modelBuilder.Entity<AuditEvent>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).ValueGeneratedOnAdd();
        });

        modelBuilder.Entity<DueQLedgerEntry>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Seq);
        });
        modelBuilder.Entity<DueQRecurringRule>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Position);
        });
        modelBuilder.Entity<SavedOuting>().HasKey(x => x.OutingId);

        modelBuilder.Entity<LifeAreaEntry>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => new { x.AreaId, x.Position });
        });
        modelBuilder.Entity<SharedFamilyWeekEvent>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Position);
        });
        modelBuilder.Entity<NutritionDailyState>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Id).ValueGeneratedNever();
        });

        modelBuilder.Entity<Project>(e =>
        {
            e.HasKey(x => x.Id);
            e.HasIndex(x => x.Position);
        });
    }

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        EnforceAppendOnlyAudit();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        EnforceAppendOnlyAudit();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    private void EnforceAppendOnlyAudit()
    {
        foreach (var entry in ChangeTracker.Entries<AuditEvent>())
        {
            if (entry.State is EntityState.Modified or EntityState.Deleted)
            {
                throw new InvalidOperationException("Audit events are append-only.");
            }
        }
    }
}
