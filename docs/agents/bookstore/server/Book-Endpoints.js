// What the books need beyond their meadow endpoints: a rule, and an endpoint that belongs to no table.
// Server.js calls this from onAfterInitialize(), when the endpoints exist.

const connectTitleRule = (pFable) =>
{
	const tmpController = pFable.MeadowEndpoints.Book.controller;
	const checkTitle = (pRecord, fHookComplete) =>
	{
		let tmpHasTitle = (typeof(pRecord.Title) === 'string') && (pRecord.Title.trim().length > 0);
		return fHookComplete(tmpHasTitle ? null : tmpController.ErrorHandler.getError('A book needs a title.', 400));
	};
	tmpController.BehaviorInjection.setBehavior('Create-PreOperation',
		(pRequest, pRequestState, fHookComplete) => checkTitle(pRequestState.RecordToCreate, fHookComplete));
	// An update may send only some of the columns. The others come from the record as it is stored.
	tmpController.BehaviorInjection.setBehavior('Update-PreOperation',
		(pRequest, pRequestState, fHookComplete) =>
			checkTitle(Object.assign({}, pRequestState.OriginalRecord, pRequestState.RecordToModify), fHookComplete));
};

const readBooksByGenre = (pFable, fCallback) =>
{
	const tmpDAL = pFable.DAL.Book;
	tmpDAL.doReads(tmpDAL.query.setDistinct(true).setDataElements(['Genre']),
		(pError, pQuery, pGenres) =>
		{
			if (pError)
			{
				return fCallback(pError);
			}
			let tmpCounts = [];
			let tmpAnticipate = pFable.newAnticipate();
			pGenres.forEach((pGenre) => tmpAnticipate.anticipate(
				(fNext) => tmpDAL.doCount(tmpDAL.query.addFilter('Genre', pGenre.Genre),
					(pCountError, pCountQuery, pCount) =>
					{
						tmpCounts.push({ Genre: pGenre.Genre || 'None', Books: pCount });
						return fNext(pCountError);
					})));
			return tmpAnticipate.wait((pWaitError) => fCallback(pWaitError, tmpCounts));
		});
};

const connectGenreReport = (pFable) =>
{
	pFable.Orator.serviceServer.get('/1.0/Report/BooksByGenre',
		(pRequest, pResponse, fNext) =>
		{
			readBooksByGenre(pFable,
				(pError, pCounts) =>
				{
					if (pError)
					{
						pFable.log.error('The genre report failed.', { Error: String(pError) });
						pResponse.send(500, { Error: 'The report could not be made.' });
						return fNext();
					}
					pResponse.send({ Genres: pCounts });
					return fNext();
				});
		});
};

module.exports.connect = (pFable) =>
{
	connectTitleRule(pFable);
	connectGenreReport(pFable);
};
