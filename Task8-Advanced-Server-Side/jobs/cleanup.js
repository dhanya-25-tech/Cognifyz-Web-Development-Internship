function startCleanupJob() {
    setInterval(() => {
        console.log('Background cleanup job running...');
    }, 60000);
}

module.exports = startCleanupJob;