# Scheduling

Calendar reminders require a scheduling mechanism. Basic cron running inside gateway or worker pods is explicitly excluded.

The scheduler, job execution model, persistence, and delivery guarantees remain undecided. This constraint does not select Kubernetes CronJobs or any other scheduling technology.

Product behavior is described in [calendar reminders](../functional/calendar-reminders.md).
