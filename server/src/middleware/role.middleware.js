export const roleMiddleware = (req, res, next) => {
  if (req.user?.role !== "organizer") {
    return res.status(403).json({ message: "Само организаторът може да извърши това действие." });
  }
  next();
};
