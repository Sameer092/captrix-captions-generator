import { HttpError } from '../middleware/errors.js';

const OUTPUT_NAME = /^captrix-[0-9a-f-]{36}\.mp4$/;

export const createFilesController = ({ outputs }) => (req, res, next) => {
  const { name } = req.params;
  const filePath = OUTPUT_NAME.test(name) ? outputs.pathFor(name, req.user.uid) : null;
  if (!filePath) throw new HttpError(404, 'not_found');
  res.sendFile(filePath, { headers: { 'Cache-Control': 'private, no-store' } }, (err) => {
    if (err && !res.headersSent) next(new HttpError(404, 'not_found'));
  });
};
