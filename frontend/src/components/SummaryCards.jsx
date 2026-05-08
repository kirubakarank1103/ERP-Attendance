import React from "react";
import {
  HiUsers,
  HiCheckCircle,
  HiXCircle,
  HiClock,
} from "react-icons/hi";

const SummaryCards = ({ students, attendanceMap }) => {
  const total = students.length;
  let present = 0, absent = 0, late = 0, unmarked = 0;

  students.forEach((s) => {
    const status = attendanceMap[s._id];
    if (status === "Present") present++;
    else if (status === "Absent") absent++;
    else if (status === "Late") late++;
    else unmarked++;
  });

  const presentPct = total ? Math.round((present / total) * 100) : 0;

  const cards = [
    {
      label: "Total Students",
      value: total,
      icon: HiUsers,
      bg: "bg-gradient-to-br from-primary-500 to-primary-700",
      iconBg: "bg-white/20",
      text: "text-white",
      sub: "text-primary-100",
      badge: null,
    },
    {
      label: "Present",
      value: present,
      icon: HiCheckCircle,
      bg: "bg-gradient-to-br from-emerald-400 to-emerald-600",
      iconBg: "bg-white/20",
      text: "text-white",
      sub: "text-emerald-100",
      badge: presentPct + "%",
    },
    {
      label: "Absent",
      value: absent,
      icon: HiXCircle,
      bg: "bg-gradient-to-br from-red-400 to-red-600",
      iconBg: "bg-white/20",
      text: "text-white",
      sub: "text-red-100",
      badge: total ? Math.round((absent / total) * 100) + "%" : "0%",
    },
    {
      label: "Late",
      value: late,
      icon: HiClock,
      bg: "bg-gradient-to-br from-amber-400 to-orange-500",
      iconBg: "bg-white/20",
      text: "text-white",
      sub: "text-amber-100",
      badge: total ? Math.round((late / total) * 100) + "%" : "0%",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className={`${card.bg} rounded-2xl p-5 shadow-card relative overflow-hidden animate-slide-up`}
            style={{ animationDelay: `${idx * 80}ms` }}
          >
            {/* Background pattern */}
            <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-white/10 -translate-y-8 translate-x-8" />
            <div className="absolute bottom-0 left-0 w-16 h-16 rounded-full bg-white/5 translate-y-6 -translate-x-6" />

            <div className="relative">
              <div className={`w-10 h-10 ${card.iconBg} rounded-xl flex items-center justify-center mb-3`}>
                <Icon className={`text-xl ${card.text}`} />
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <p className={`text-3xl font-bold ${card.text} leading-none`}>
                    {card.value}
                  </p>
                  <p className={`text-xs font-medium ${card.sub} mt-1`}>
                    {card.label}
                  </p>
                </div>
                {card.badge && (
                  <span className="text-lg font-bold text-white/70">
                    {card.badge}
                  </span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SummaryCards;
