import { BadgeCheck, MapPin, MessageCircle, Sparkles, UserPlus, Check, Clock, ShieldAlert } from 'lucide-react';
import Avatar from '../common/Avatar';

export default function PersonCard({
  person,
  onConnect,
  onOpenDetail,
  onMessage,
  onReport,
}) {
  const conn = person.connection || { status: 'NONE' };

  return (
    <div className="bg-white rounded-3xl border border-[#E7E4DC] p-5 flex flex-col justify-between hover:border-[#141413]/40 hover:shadow-md transition-all">
      <div>
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenDetail?.(person)}
            className="flex items-center gap-3.5 text-left group"
          >
            <Avatar src={person.avatarUrl} name={person.name} size="lg" isOnline={person.isOnline} />
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-display font-bold text-lg text-[#141413] group-hover:text-[#6D28D9] transition-colors">
                  {person.name}
                </h3>
                {person.isEmailVerified && (
                  <BadgeCheck
                    className="w-4 h-4 text-[#2563EB] shrink-0"
                    title="Verified Kith Member"
                  />
                )}
              </div>
              <p className="text-xs text-[#57534E] flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#6D28D9]" />
                {person.neighborhood ? `${person.neighborhood}, ${person.city}` : person.city}
                {person.age ? ` · ${person.age}` : ''}
              </p>
            </div>
          </button>

          {onReport && (
            <button
              type="button"
              onClick={() => onReport(person)}
              title="Report or block user"
              className="p-1.5 rounded-full text-[#57534E]/60 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <ShieldAlert className="w-4 h-4" />
            </button>
          )}
        </div>

        <p className="text-sm text-[#57534E] mt-4 line-clamp-2 leading-relaxed">{person.bio}</p>

        {/* Shared Interests */}
        <div className="mt-4 space-y-2">
          {person.sharedInterests?.length > 0 && (
            <div className="flex items-center gap-1 text-[11px] font-bold text-[#3F6212]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{person.sharedInterests.length} shared interests</span>
            </div>
          )}
          <div className="flex flex-wrap gap-1.5">
            {(person.interests || []).slice(0, 4).map((interest) => {
              const isShared = person.sharedInterests?.includes(interest);
              return (
                <span
                  key={interest}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                    isShared
                      ? 'bg-[#ECFCCB] text-[#3F6212] border border-[#A3E635]/60'
                      : 'bg-[#FAF8F5] text-[#57534E] border border-[#E7E4DC]'
                  }`}
                >
                  {interest}
                </span>
              );
            })}
          </div>
        </div>

        {/* Mutual Communities & Social Pref */}
        <div className="mt-3 pt-3 border-t border-[#F2EFE9] space-y-1 text-[11px] text-[#57534E]">
          {person.mutualCommunities?.length > 0 && (
            <p className="font-semibold text-[#6D28D9]">
              Mutual: {person.mutualCommunities.map((c) => c.name).join(', ')}
            </p>
          )}
          <p>Prefers: {person.socialPreference}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-4 pt-3 border-t border-[#F2EFE9] flex items-center gap-2">
        <button
          type="button"
          onClick={() => onOpenDetail?.(person)}
          className="px-4 py-2 rounded-full border border-[#E7E4DC] text-xs font-bold text-[#141413] hover:bg-[#FAF8F5] transition-colors"
        >
          View Profile
        </button>

        {conn.status === 'ACCEPTED' ? (
          <button
            type="button"
            onClick={() => onMessage?.(person)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#141413] text-white text-xs font-bold hover:bg-[#6D28D9] transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#A3E635]" />
            Message
          </button>
        ) : conn.status === 'PENDING' ? (
          <span className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#F2EFE9] text-[#57534E] text-xs font-bold">
            <Clock className="w-3.5 h-3.5" />
            {conn.direction === 'OUTGOING' ? 'Request Sent' : 'Pending Reply'}
          </span>
        ) : (
          <button
            type="button"
            onClick={() => onConnect?.(person)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#EDE9FE] text-[#6D28D9] hover:bg-[#6D28D9] hover:text-white text-xs font-bold transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Connect
          </button>
        )}
      </div>
    </div>
  );
}
